import { $a as e, $d as t, $l as n, $n as r, $r as i, Aa as a, Al as o, Bf as s, Br as c, D as l, Dd as u, Ep as d, Fa as f, Fi as p, G as m, Ga as h, Gf as g, Gu as _, Ha as v, J as y, Ja as b, K as x, Ka as S, La as C, Li as w, Ll as T, Ma as ee, Mc as E, Mi as D, Mp as O, Mr as te, Na as ne, Nf as re, Oo as ie, Pa as ae, Pi as k, Qa as oe, Qn as se, Qo as ce, Qu as le, R as ue, Ra as de, Rl as fe, Sp as pe, Td as me, Ua as A, Va as he, Vl as ge, Wa as _e, Wl as ve, Xa as ye, Xl as be, Xn as xe, Ya as j, Yu as Se, Za as M, Zd as Ce, Zl as we, Zn as Te, _a as Ee, _d as De, _l as Oe, _t as ke, ao as Ae, ar as N, au as je, bl as Me, co as Ne, da as Pe, dn as Fe, do as Ie, ds as Le, du as Re, el as ze, er as Be, eu as P, fa as Ve, ff as F, fn as He, fo as Ue, fu as We, gd as Ge, gl as Ke, gn as I, gp as L, ha as qe, hd as R, hl as Je, hn as Ye, ho as Xe, i as Ze, id as Qe, in as $e, io as et, jl as tt, jp as nt, ka as rt, kl as it, kp as at, md as z, mn as ot, mp as st, mt as ct, n as lt, no as ut, nr as dt, o as ft, of as pt, ol as mt, oo as ht, or as gt, pa as _t, pn as vt, po as yt, ps as bt, pu as B, qa as xt, qf as St, qu as Ct, ro as wt, sl as Tt, sn as Et, so as Dt, su as Ot, t as kt, tl as At, tr as jt, tu as Mt, ua as Nt, ul as Pt, un as Ft, uo as It, up as Lt, uu as Rt, va as zt, vd as V, vf as Bt, vi as Vt, vl as Ht, wd as Ut, xl as Wt, ya as Gt, yi as Kt, yl as qt, yp as Jt, za as Yt, zl as Xt } from "./Checkbox-IAlxCTK5.js";
import { f as Zt, r as Qt } from "./data-OTiWca5F.js";
import { P as $t } from "./home-D0emz6eh.js";
import { $ as en, At as tn, Bt as nn, C as rn, Ct as an, D as on, Dt as sn, Et as cn, F as ln, Ft as un, Gt as dn, H as fn, Ht as H, I as pn, It as mn, J as U, K as hn, Kt as gn, L as _n, Mt as vn, N as yn, O as bn, Ot as xn, Q as Sn, Rt as Cn, St as wn, T as Tn, Tt as En, U as Dn, Ut as On, V as kn, Vt as W, Wt as An, X as jn, Z as Mn, _t as Nn, a as Pn, at as Fn, bt as G, c as In, d as Ln, ft as Rn, g as zn, gt as Bn, h as Vn, ht as Hn, it as Un, j as Wn, jt as Gn, kt as Kn, l as qn, lt as Jn, m as Yn, mt as Xn, nt as Zn, o as Qn, p as $n, pt as er, q as tr, r as nr, rt as rr, s as ir, st as ar, t as or, tt as sr, u as cr, ut as lr, v as ur, vt as dr, w as fr, x as pr, xt as mr, yt as hr, z as gr } from "./Image-BcYup0Pn.js";
import { C as _r, D as vr, E as yr, F as br, H as xr, I as Sr, M as Cr, N as wr, O as Tr, V as K, a as Er, c as Dr, f as Or, h as kr, i as Ar, m as jr, p as Mr, s as Nr, u as Pr } from "./extent-D4JpcwEn.js";
// src/stores/pick.ts
function Fr(e) {
	if (e.to.kind === "note" || e.to.kind === "spot" || e.to.kind === "quick") throw Error(`「${e.name}」不能关联`);
	return e.to;
}
var Ir = (e, t) => new Promise((n) => {
	let r = null;
	e({
		...t,
		many: !1,
		finish: (e) => {
			r = e[0] ?? null;
		},
		ended: () => n(r)
	});
});
function Lr(e) {
	let t = Jt(null), n = Jt([]), r = L(!1), i = L(""), a = L(""), o = L(!1), c = null;
	function l() {
		let e = t.value;
		t.value = null, n.value = [], r.value = !1, i.value = "", a.value = "", c = null, o.value = !1, e?.ended?.();
	}
	function u(e, n, r = "page") {
		d(), t.value = e, c = n, o.value = r === "map";
	}
	function d() {
		let e = c;
		l(), e?.();
	}
	function f(e) {
		t.value === e && l();
	}
	function p(e) {
		let n = t.value?.state(e) ?? null;
		return n === null ? "" : n === "here" ? "已经在这里" : n === "self" ? "就是它自己" : n.no;
	}
	let m = z(() => new Set(n.value.map((e) => e.key))), h = z(() => t.value?.lost() ?? null), g = z(() => !!t.value && n.value.length > 0 && !r.value && !h.value);
	function _(e) {
		n.value = n.value.filter((t) => t.key !== e), i.value = "";
	}
	function v(e) {
		let o = t.value;
		o && !r.value && (a.value = "", m.value.has(e.key) ? _(e.key) : p(e.key) || (n.value = o.many ? [...n.value, e] : [e], i.value = ""));
	}
	function y(e) {
		return !t.value || r.value || p(e.key) ? !1 : (n.value = [e], i.value = "", !0);
	}
	async function b() {
		let a = t.value, o = e.version.value;
		if (!a || !g.value) return !1;
		r.value = !0, i.value = "";
		try {
			await a.finish(n.value);
		} catch (e) {
			return t.value === a && (r.value = !1, i.value = `没存上：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		return t.value === a && e.version.value === o && d(), !0;
	}
	return s([e.version, e.page], () => {
		t.value && d();
	}, { flush: "sync" }), s(() => t.value?.has ? n.value.filter((e) => !t.value.has(e.key)) : [], (e) => {
		if (!e.length) return;
		let t = new Set(e.map((e) => e.key));
		n.value = n.value.filter((e) => !t.has(e.key)), a.value = `${e.map((e) => `「${e.name}」`).join("")}已经不在了，去掉了`;
	}), {
		job: t,
		onMap: o,
		picked: n,
		keys: m,
		busy: r,
		error: i,
		note: a,
		lost: h,
		ready: g,
		start: u,
		cancel: d,
		left: f,
		why: p,
		toggle: v,
		only: y,
		drop: _,
		finish: b
	};
}
var Rr = Xe("pick", () => Lr({
	version: pe(Ze(), "contextVersion"),
	page: pe(y(), "page")
})), zr = (e) => Array.isArray(e) && typeof e[0] == "number", Br = (e) => e.type === "Polygon" || e.type === "MultiPolygon", Vr = (e) => JSON.parse(JSON.stringify(e));
function Hr(e, t) {
	if (e.type === "GeometryCollection") return;
	let n = (r, i, a, o) => {
		zr(r) ? t(r, i, Br(e) && a >= 4 && o === a - 1) : Array.isArray(r) && r.forEach((e, t) => n(e, [...i, t], r.length, t));
	};
	n(e.coordinates, [], 0, 0);
}
function Ur(e, t) {
	let n = [];
	return Hr(e, (e, r, i) => {
		if (i) return;
		let [a, o] = t(e[0], e[1]);
		n.push({
			ref: r,
			pt: {
				x: a,
				y: o
			}
		});
	}), n;
}
function Wr(e, t, n) {
	if (!t.length) return n;
	let r = e;
	for (let e = 0; e < t.length - 1; e++) r = r[t[e]];
	return r[t[t.length - 1]] = n, e;
}
var Gr = (e, t) => t.reduce((e, t) => e[t], e);
function Kr(e, t, n) {
	if (e.type === "GeometryCollection") return e;
	let r = Vr(e), i = [...n], a = Wr(r.coordinates, t, i);
	if (Br(e) && t.length && t[t.length - 1] === 0) {
		let e = Gr(a, t.slice(0, -1));
		e.length >= 4 && (e[e.length - 1] = [...n]);
	}
	return {
		...r,
		coordinates: a
	};
}
function qr(e, t, n, r, i) {
	if (e.type === "GeometryCollection") return {
		...e,
		geometries: e.geometries.map((e) => qr(e, t, n, r, i))
	};
	let a = Vr(e), o = a.coordinates, s = [];
	Hr(e, (e, a) => {
		let [o, c] = r(e[0], e[1]), [l, u] = i(o + t, c + n);
		s.push([a, [
			l,
			u,
			...e.slice(2)
		]]);
	});
	let c = o;
	for (let [e, t] of s) c = Wr(c, e, t);
	return {
		...a,
		coordinates: c
	};
}
function Jr(e, t) {
	let n = (e) => {
		let [n, r] = t(e[0], e[1]);
		return {
			x: n,
			y: r
		};
	};
	switch (e.type) {
		case "Point": return {
			kind: "point",
			parts: [[n(e.coordinates)]]
		};
		case "MultiPoint": return {
			kind: "point",
			parts: e.coordinates.map((e) => [n(e)])
		};
		case "LineString": return {
			kind: "line",
			parts: [e.coordinates.map(n)]
		};
		case "MultiLineString": return {
			kind: "line",
			parts: e.coordinates.map((e) => e.map(n))
		};
		case "Polygon": return {
			kind: "area",
			parts: e.coordinates.map((e) => e.map(n))
		};
		case "MultiPolygon": return {
			kind: "area",
			parts: e.coordinates.flatMap((e) => e.map((e) => e.map(n)))
		};
		default: return {
			kind: "point",
			parts: []
		};
	}
}
var Yr = (e, t, n) => {
	let r = n[0] - t[0], i = n[1] - t[1], a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((e.x - t[0]) * r + (e.y - t[1]) * i) / a)) : 0;
	return Math.hypot(e.x - (t[0] + o * r), e.y - (t[1] + o * i));
}, Xr = (e, t) => {
	let n = !1;
	for (let r of t) for (let t = 0, i = r.length - 1; t < r.length; i = t++) {
		let [a, o] = r[t], [s, c] = r[i];
		o > e.y != c > e.y && e.x < (s - a) * (e.y - o) / (c - o) + a && (n = !n);
	}
	return n;
}, Zr = (e) => {
	let t = 0;
	for (let n = 0, r = e.length - 1; n < e.length; r = n++) t += (e[r][0] + e[n][0]) * (e[r][1] - e[n][1]);
	return Math.abs(t / 2);
};
function Qr(e, t, n, r = !1) {
	let i = (r ? 20 : 12) / (n || 1), a = null;
	for (let r of e.markers) {
		let e = Math.hypot(r.x - t.x, r.y - t.y);
		e <= (r.icon ? Math.max(i, (it(o(r.style, r.iconLevel)) + 3) / (n || 1)) : i) && (!a || e < a.d) && (a = {
			m: r,
			d: e
		});
	}
	return a ? {
		key: a.m.key,
		x: a.m.x,
		y: a.m.y
	} : null;
}
function $r(e, t, n, r = !1) {
	let i = n || 1, a = (r ? 20 : 12) / i, s = (r ? 14 : 8) / i, c = e.markers.flatMap((e) => {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		return n <= (e.icon ? Math.max(a, (it(o(e.style, e.iconLevel)) + 3) / i) : a) ? [{
			key: e.key,
			d: n
		}] : [];
	}).sort((e, t) => e.d - t.d).map((e) => e.key), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set();
	for (let n of e.streets) for (let e = 1; e < n.points.length; e++) {
		let r = Yr(t, n.points[e - 1], n.points[e]);
		r <= s && r < (l.get(n.key) ?? Infinity) && (l.set(n.key, r), n.name.trim() && u.add(n.key));
	}
	let d = [...l].sort((e, t) => e[1] - t[1]).map(([e]) => e), f = [];
	for (let n of e.regions) {
		if (!Xr(t, n.geometry.type === "Polygon" ? n.geometry.coordinates : n.geometry.coordinates.flat())) continue;
		n.named !== !1 && u.add(n.key);
		let e = n.polygons.filter((e) => Xr(t, [e])).map(Zr).filter((e) => e > 0);
		f.push({
			key: n.key,
			a: Math.min(...e.length ? e : n.polygons.map(Zr).filter((e) => e > 0), Infinity)
		});
	}
	f.sort((e, t) => e.a - t.a);
	let p = f.map((e) => e.key), m = (e) => u.has(e), h = (e) => !u.has(e);
	return {
		markers: c,
		lines: d,
		regions: p,
		order: [.../* @__PURE__ */ new Set([
			...c,
			...d.filter(m),
			...p.filter(m),
			...d.filter(h),
			...p.filter(h)
		])],
		first: d.some(m) ? d.filter(m) : p.some(m) ? [] : d
	};
}
var ei = (e) => e.markers.length ? e.markers.length >= 2 ? e.markers : null : e.first.length >= 2 ? e.first : null, ti = (e, t, n, r = !1) => $r(e, t, n, r).order[0] ?? null;
function ni(e, t, n, r = !1) {
	let i = (r ? 18 : 12) / (n || 1), a = null;
	for (let n of e) {
		let e = Math.hypot(n.pt.x - t.x, n.pt.y - t.y);
		e <= i && (!a || e < a.d) && (a = {
			v: n,
			d: e
		});
	}
	return a?.v ?? null;
}
function ri(e) {
	if (e.type === "GeometryCollection" || e.type === "Point" || e.type === "MultiPoint") return [];
	let t = [], n = (r, i) => {
		Array.isArray(r) && (r.length && zr(r[0]) ? t.push({
			path: i,
			pos: r,
			ring: Br(e)
		}) : r.forEach((e, t) => n(e, [...i, t])));
	};
	return n(e.coordinates, []), t;
}
function ii(e, t) {
	let n = [];
	for (let r of ri(e)) for (let e = 0; e + 1 < r.pos.length; e++) {
		let i = t(r.pos[e][0], r.pos[e][1]), a = t(r.pos[e + 1][0], r.pos[e + 1][1]);
		n.push({
			ref: [...r.path, e],
			pt: {
				x: (i[0] + a[0]) / 2,
				y: (i[1] + a[1]) / 2
			}
		});
	}
	return n;
}
function ai(e, t, n, r = !1) {
	let i = (r ? 18 : 10) / (n || 1), a = null;
	for (let n of e) {
		let e = Math.hypot(n.pt.x - t.x, n.pt.y - t.y);
		e <= i && (!a || e < a.d) && (a = {
			m: n,
			d: e
		});
	}
	return a?.m ?? null;
}
function oi(e, t, n) {
	if (e.type === "GeometryCollection" || !t.length) return {
		geometry: e,
		ref: t
	};
	let r = Vr(e), i = Gr(r.coordinates, t.slice(0, -1)), a = t[t.length - 1] + 1;
	return i.splice(a, 0, [...n]), {
		geometry: r,
		ref: [...t.slice(0, -1), a]
	};
}
function si(e, t) {
	if (e.type === "GeometryCollection") return { refused: "这个形状比较复杂，只能整体移动" };
	if (e.type === "Point") return { refused: "点没有顶点可删，要删整个点请用「删除」" };
	let n = Vr(e);
	if (e.type === "MultiPoint") {
		let e = n.coordinates;
		return e.length < 2 ? { refused: "多点至少要留 1 个，要删整个请用「删除」" } : (e.splice(t[0], 1), { geometry: n });
	}
	let r = Gr(n.coordinates, t.slice(0, -1)), i = t[t.length - 1];
	if (Br(e)) {
		if (r.length <= 4) return { refused: "面至少要 3 个点，不能再删了" };
		r.splice(i, 1), i === 0 && (r[r.length - 1] = [...r[0]]);
	} else {
		if (r.length <= 2) return { refused: "线至少要 2 个点，不能再删了" };
		r.splice(i, 1);
	}
	return { geometry: n };
}
// src/core/map/vendor/atlas-lighting/app/vision/wallList.ts
var ci = /* @__PURE__ */ new WeakMap();
function li(e) {
	let t = ci.get(e);
	return t || (t = Object.values(e).flatMap((e) => $e(e) ?? []), ci.set(e, t)), t;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallEnds.ts
var ui = 10;
function di(e, t, n, { skip: r, avoid: i = [], also: a = [] } = {}) {
	let o = li(t).flatMap((e) => r?.has(e.id) ? [] : [e.p1, e.p2]), s = null, c = ui / n;
	for (let t of [...o, ...a]) {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		n <= c && !i.some((e) => pi(e, t)) && (c = n, s = t);
	}
	return s ? {
		x: s.x,
		y: s.y
	} : null;
}
function fi(e, t) {
	return li(t).flatMap((t) => [...pi(t.p1, e) ? [{
		wallId: t.id,
		end: "p1"
	}] : [], ...pi(t.p2, e) ? [{
		wallId: t.id,
		end: "p2"
	}] : []]);
}
function pi(e, t) {
	return Math.abs(e.x - t.x) < 2 && Math.abs(e.y - t.y) < 2;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallJoints.ts
var mi = Math.sin(Math.PI / 180);
function hi(e) {
	let { id: t, kind: n, ...r } = e;
	return r;
}
function gi(e, t, n) {
	let r = pi(t.p1, n) ? t.p2 : t.p1;
	return pi(e.p2, n) ? {
		...e,
		p2: r
	} : {
		...e,
		p1: r
	};
}
function _i(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = Math.hypot(n, r) * Math.hypot(i, a);
	return o > 0 && Math.abs(n * a - r * i) / o < mi;
}
function vi(e, t) {
	let n = e[t];
	if (!n || n.type !== "door" && n.type !== "secret-door") return null;
	let { closed: r, locked: i, ...a } = hi(n), o = {
		...a,
		type: "solid"
	}, s = [t];
	for (let r of [n.p1, n.p2]) {
		let n = fi(r, e).filter((e) => e.wallId !== t), i = n.length === 1 ? e[n[0].wallId] : void 0;
		i && i.type === "solid" && _i(i, o) && (o = gi(hi(i), o, r), s.push(i.id));
	}
	return {
		remove: s,
		add: [o]
	};
}
// src/core/map/wall-edits.ts
var yi = () => ({
	create: [],
	update: [],
	remove: []
}), bi = [
	{
		id: "wall",
		label: "实墙"
	},
	{
		id: "door",
		label: "门"
	},
	{
		id: "secret",
		label: "暗门"
	},
	{
		id: "window",
		label: "窗"
	},
	{
		id: "terrain",
		label: "地形墙"
	},
	{
		id: "oneway",
		label: "单向墙"
	},
	{
		id: "ethereal",
		label: "可穿过的墙"
	}
], xi = {
	door: 0,
	ds: 0,
	move: 20,
	sight: 20,
	light: 20,
	sound: 20,
	dir: 0
};
function Si(e, t) {
	return e === "door" ? {
		...xi,
		door: 1
	} : e === "secret" ? {
		...xi,
		door: 2
	} : e === "window" ? {
		...xi,
		sight: 30,
		light: 30,
		threshold: {
			light: 2 * t,
			sight: 2 * t,
			attenuation: !0
		}
	} : e === "terrain" ? {
		...xi,
		sight: 10,
		light: 10,
		sound: 10
	} : e === "oneway" ? {
		...xi,
		dir: 1
	} : e === "ethereal" ? {
		...xi,
		move: 0,
		sound: 0
	} : { ...xi };
}
var Ci = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), wi = (e, t) => [
	e.x,
	e.y,
	t.x,
	t.y
];
function Ti(e, t, n, r, i) {
	let a = e.map(Ci);
	return a.slice(1).flatMap((e, o) => {
		let s = a[o];
		return s.x === e.x && s.y === e.y ? [] : [{
			_id: r(),
			c: wi(s, e),
			...Si(t, n),
			...i ? { levels: [i] } : {}
		}];
	});
}
function Ei(e, t) {
	return e.map((e) => {
		let n = e.c[2] - e.c[0], r = e.c[3] - e.c[1], i = t === "left" ? {
			x: r,
			y: -n
		} : {
			x: -r,
			y: n
		}, a = de({
			...e,
			dir: 1
		});
		return {
			...e,
			dir: a && a.x * i.x + a.y * i.y > 0 ? 1 : 2
		};
	});
}
var Di = (e, t) => Kt(e, t), Oi = (e, t = "solid") => {
	let n = _e(e);
	return n ? {
		id: e._id,
		kind: "wall",
		type: t,
		p1: {
			x: n[0],
			y: n[1]
		},
		p2: {
			x: n[2],
			y: n[3]
		}
	} : null;
}, ki = (e, t = () => "solid") => Object.fromEntries(e.flatMap((e) => {
	let n = Oi(e, t(e));
	return n ? [[e._id, n]] : [];
})), Ai = (e, t, n, r = []) => di(t, ki(e), n, { also: r });
function ji(e, t, n) {
	let r = null, i = n;
	for (let n of e) {
		let e = Oi(n);
		if (!e) continue;
		let a = Math.max(0, Math.min(1, Vt(e, t) ?? 0)), o = {
			x: e.p1.x + a * (e.p2.x - e.p1.x),
			y: e.p1.y + a * (e.p2.y - e.p1.y)
		}, s = Math.hypot(t.x - o.x, t.y - o.y);
		s <= i && (i = s, r = {
			wall: n,
			at: o
		});
	}
	return r;
}
var Mi = (e, t) => {
	let n = A(e).levels, r = A(t).levels;
	return !n.length || !r.length || n.some((e) => r.includes(e));
};
function Ni(e) {
	let { _id: t, c: n, door: r, ds: i, animation: a, doorSound: o, ...s } = e, { door: c, ds: l, levels: u, ...d } = A(e), f = (e) => Array.isArray(e) ? e.map(f) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, f(e[t])])) : e;
	return JSON.stringify(f({
		...s,
		...d,
		levels: [...u].sort()
	}));
}
var Pi = (e) => ({
	x: e.c[2] - e.c[0],
	y: e.c[3] - e.c[1]
}), Fi = (e, t) => {
	let n = Pi(e), r = Pi(t), i = Math.hypot(n.x, n.y) * Math.hypot(r.x, r.y);
	return i > 0 && Math.abs(n.x * r.y - n.y * r.x) / i < Math.sin(Math.PI / 180);
};
function Ii(e, t, n) {
	let r = e.find((e) => e._id === t), i = yi();
	if (!r || !Oi(r)) return {
		...i,
		remove: r ? [t] : []
	};
	let a = e.filter((e) => e._id === t || Mi(e, r)), o = ki(a), s = o[t], c = [s.p1, s.p2].flatMap((e) => {
		let n = fi(e, o).filter((e) => e.wallId !== t).map((e) => a.find((t) => t._id === e.wallId)).filter((e) => Fi(e, r));
		return n.length ? [n] : [];
	});
	if (!c.length) return {
		...i,
		remove: [t]
	};
	let l = (e) => !A(e).door && !n.has(e._id) && Ni(e) === Ni(r) && (!A(r).dir || Pi(e).x * Pi(r).x + Pi(e).y * Pi(r).y > 0), { animation: u, doorSound: d, ...f } = r, p = {
		...f,
		door: 0,
		ds: 0
	};
	if (n.has(t) || !c.every((e) => e.length === 1 && l(e[0]))) return {
		...i,
		update: [p]
	};
	let m = new Set(c.map((e) => e[0]._id)), h = vi(ki(a, (e) => m.has(e._id) ? "solid" : "door"), t), g = a.find((e) => e._id === h.remove.find((e) => e !== t)), _ = h.add[0];
	return {
		create: [],
		update: [{
			...g,
			c: wi(_.p1, _.p2)
		}],
		remove: h.remove.filter((e) => e !== g._id)
	};
}
function Li(e, t, n) {
	let r = Ci(n), i = yi();
	for (let { wallId: n, end: a } of fi(t, ki(e))) {
		let t = e.find((e) => e._id === n), o = [...t.c];
		if (o.splice(a === "p1" ? 0 : 2, 2, r.x, r.y), pi({
			x: o[0],
			y: o[1]
		}, {
			x: o[2],
			y: o[3]
		})) return null;
		i.update.push({
			...t,
			c: o
		});
	}
	return i;
}
var Ri = (e) => ({
	...e,
	dir: A(e).dir === 1 ? 2 : 1
}), zi = (e) => Math.hypot(e.c[2] - e.c[0], e.c[3] - e.c[1]);
function Bi(e, t, n) {
	let r = Oi(e);
	if (!r) return null;
	let i = r.p2.x - r.p1.x, a = r.p2.y - r.p1.y, o = (e) => Ci({
		x: r.p1.x + e * i,
		y: r.p1.y + e * a
	}), s = Math.max(0, Math.min(1, Vt(r, t) ?? 0));
	if (!n || n.type !== 1 || !(n.size > 0)) return o(s);
	let c = [];
	for (let [e, t, o] of [[
		r.p1.x,
		i,
		n.x ?? 0
	], [
		r.p1.y,
		a,
		n.y ?? 0
	]]) {
		if (!t) continue;
		let r = Math.min(e, e + t), i = Math.max(e, e + t);
		for (let a = o + Math.ceil((r - o) / n.size) * n.size; a <= i; a += n.size) c.push((a - e) / t);
	}
	let l = c.filter((e) => e > 0 && e < 1);
	return o(l.length ? l.reduce((e, t) => Math.abs(t - s) < Math.abs(e - s) ? t : e) : s);
}
function Vi(e, t, n) {
	let r = Bi(e, t, null);
	if (!r) return { error: "end" };
	let [i, a, o, s] = e.c;
	if (r.x === i && r.y === a || r.x === o && r.y === s) return { error: "end" };
	let c = [
		i,
		a,
		r.x,
		r.y
	], l = [
		r.x,
		r.y,
		o,
		s
	], [u, d] = Math.hypot(o - r.x, s - r.y) > Math.hypot(r.x - i, r.y - a) ? [l, c] : [c, l];
	return {
		create: [{
			...structuredClone(e),
			_id: n(),
			c: d
		}],
		update: [{
			...structuredClone(e),
			c: u
		}],
		remove: []
	};
}
function Hi(e, t, n) {
	let r = fi(t, ki(e));
	if (r.length !== 2) return { error: "junction" };
	let [i, a] = r.map((t) => e.find((e) => e._id === t.wallId));
	if (n.has(i._id) && n.has(a._id)) return { error: "noted" };
	let o = n.has(i._id) ? i : n.has(a._id) ? a : zi(i) >= zi(a) ? i : a, s = o === i ? a : i, c = (e) => r.find((t) => t.wallId === e._id).end, l = (e) => c(e) === "p1" ? [e.c[2], e.c[3]] : [e.c[0], e.c[1]], u = c(o) === "p1" ? [...l(s), ...l(o)] : [...l(o), ...l(s)], d = (e, t) => {
		let n = A(e).dir;
		return !n || t ? n : 3 - n;
	}, f = Ni(i) === Ni(a) && A(i).door === A(a).door && A(i).ds === A(a).ds, p = (e, t) => ({
		...e,
		dir: d(e, t)
	}), m = p(o, !0), h = p(s, c(s) !== c(o));
	return (Ni(m) !== Ni(h) || A(m).door !== A(h).door || A(m).ds !== A(h).ds) && (!f || A(i).dir) || u[0] === u[2] && u[1] === u[3] ? { error: "differs" } : {
		create: [],
		update: [{
			...o,
			c: u
		}],
		remove: [s._id]
	};
}
function Ui(e, t, n) {
	let r = e.find((e) => e._id === t), i = yi();
	if (!r || !Oi(r)) return {
		...i,
		remove: r ? [t] : []
	};
	let a = e.filter((e) => e._id === t || Mi(e, r)), o = ki(a), s = o[t], c = [s.p1, s.p2].map((e) => fi(e, o).filter((e) => e.wallId !== t).map((e) => a.find((t) => t._id === e.wallId)));
	if (!c[0].length && !c[1].length) return {
		...i,
		remove: [t]
	};
	let [l, u] = c.map((e) => e.length === 1 && Fi(e[0], r) ? e[0] : null), { threshold: d, ...f } = r, p = {
		...f,
		...Si("wall", 0)
	};
	if (n.has(t) || !l || !u || A(l).door || A(u).door || Ni(l) !== Ni(u) || n.has(l._id) && n.has(u._id)) return {
		...i,
		update: [p]
	};
	let m = n.has(l._id) ? l : n.has(u._id) ? u : zi(l) >= zi(u) ? l : u, h = m === l ? u : l, g = (e, t) => Math.hypot(e.c[0] - t.x, e.c[1] - t.y) > Math.hypot(e.c[2] - t.x, e.c[3] - t.y) ? [e.c[0], e.c[1]] : [e.c[2], e.c[3]], _ = m === l ? s.p1 : s.p2, v = m === l ? s.p2 : s.p1, y = g(m, _), b = g(h, v), x = y[0] === m.c[0] && y[1] === m.c[1];
	return {
		create: [],
		update: [{
			...m,
			c: x ? [...y, ...b] : [...b, ...y]
		}],
		remove: [t, h._id]
	};
}
function Wi(e) {
	let t = A(e), n = (e) => [
		e.door,
		e.move,
		e.sight,
		e.light,
		e.sound,
		+!!e.dir
	].join();
	return bi.find((e) => n(A(Si(e.id, 0))) === n(t))?.id ?? null;
}
function Gi(e, t) {
	let n = e.find((e) => e._id === t), r = ki(e);
	if (!n || !r[t]) return n ? [t] : [];
	let i = (e) => `${v(e)}|${h(e)}`, a = [t], o = new Set(a);
	for (let s of [r[t].p1, r[t].p2]) {
		let c = t, l = s;
		for (;;) {
			let t = fi(l, r);
			if (t.length !== 2) break;
			let s = t.find((e) => e.wallId !== c), u = s && e.find((e) => e._id === s.wallId);
			if (!u || o.has(u._id) || i(u) !== i(n)) break;
			o.add(u._id), a.push(u._id), c = u._id, l = s.end === "p1" ? r[u._id].p2 : r[u._id].p1;
		}
	}
	return a;
}
// src/core/map/wall-door.ts
var Ki = {
	junction: "这里有岔口，门要避开它",
	opening: "这里已经有门窗，用【选择】改",
	noted: "这段墙挂着笔记，先解除或换个地方",
	differs: "这几段墙的设置不一样",
	apart: "两头要在同一串墙上",
	unclear: "这样放会和墙叠在一起，沿着墙拖，或换个地方"
}, qi = (e, t) => Math.hypot(t.x - e.x, t.y - e.y), Ji = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
}), Yi = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), Xi = (e) => Object.fromEntries(e.flatMap((e) => {
	let t = _e(e);
	return t ? [[e._id, {
		id: e._id,
		kind: "wall",
		type: "solid",
		p1: {
			x: t[0],
			y: t[1]
		},
		p2: {
			x: t[2],
			y: t[3]
		}
	}]] : [];
})), Zi = (e, t, n) => {
	let r = t.x - e.x, i = t.y - e.y, a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((n.x - e.x) * r + (n.y - e.y) * i) / a)) : 0;
	return {
		t: o,
		d: Math.hypot(n.x - e.x - o * r, n.y - e.y - o * i)
	};
};
function Qi(e, t, n) {
	let r = new Map(e.map((e) => [e._id, e])), i = t[n], a = /* @__PURE__ */ new Set([n]), o = !1, s = (e, n) => {
		let i = [];
		for (;;) {
			let s = fi(e, t);
			if (s.length !== 2) return {
				steps: i,
				junction: s.length > 2
			};
			let c = s.find((e) => e.wallId !== n);
			if (!c) return {
				steps: i,
				junction: !1
			};
			if (a.has(c.wallId)) return o = !0, {
				steps: i,
				junction: !1
			};
			a.add(c.wallId);
			let l = t[c.wallId], u = c.end === "p1" ? l.p1 : l.p2, d = c.end === "p1" ? l.p2 : l.p1;
			i.push({
				w: r.get(c.wallId),
				from: u,
				to: d
			}), n = c.wallId, e = d;
		}
	}, c = s(i.p2, n), l = o ? {
		steps: [],
		junction: !1
	} : s(i.p1, n), u = [
		...l.steps.reverse().map((e) => ({
			w: e.w,
			from: e.to,
			to: e.from
		})),
		{
			w: r.get(n),
			from: i.p1,
			to: i.p2
		},
		...c.steps
	], d = 0;
	return {
		links: u.map((e) => {
			let t = qi(e.from, e.to), n = {
				...e,
				s: d,
				len: t
			};
			return d += t, n;
		}),
		total: d,
		closed: o,
		head: l.junction,
		tail: c.junction
	};
}
var $i = (e, t) => {
	let n = e.closed ? (t % e.total + e.total) % e.total : Math.max(0, Math.min(e.total, t)), r = e.links.find((e) => n <= e.s + e.len) ?? e.links.at(-1);
	return {
		p: Ji(r.from, r.to, r.len ? (n - r.s) / r.len : 0),
		link: r
	};
};
function ea(e, t) {
	let n = {
		s: 0,
		d: Infinity
	};
	for (let r of e.links) {
		let e = Zi(r.from, r.to, t);
		e.d < n.d && (n = {
			s: r.s + e.t * r.len,
			d: e.d
		});
	}
	return n;
}
var ta = (e, t, n, r) => e.flatMap((e) => {
	let i = t[e._id], a = i ? Zi(i.p1, i.p2, n).d : Infinity;
	return a <= r ? [{
		w: e,
		d: a
	}] : [];
}).sort((e, t) => e.d - t.d).map((e) => e.w);
function na(e, t, n, r, i, a) {
	let o = (n - t) / 10, s = e.closed ? [
		-e.total,
		0,
		e.total
	].flatMap((t) => e.links.map((e) => ({
		...e,
		s: e.s + t
	}))) : e.links, c = 1e-6, l = s.filter((e) => e.s + e.len > t + c && e.s < n - c);
	if (!l.length) return {
		error: "unclear",
		ghost: {
			from: $i(e, t).p,
			to: $i(e, n).p
		}
	};
	if (!a) {
		let e = l[0], r = l.at(-1);
		t - e.s < o && (t = e.s), r.s + r.len - n < o && (n = r.s + r.len);
	}
	l = s.filter((e) => e.s + e.len > t + c && e.s < n - c);
	let u = Yi($i(e, t).p), d = Yi($i(e, n).p), f = {
		from: u,
		to: d
	}, p = (e) => ({
		error: e,
		ghost: f
	});
	if (l.some((e) => A(e.w).door || v(e.w) === "window")) return p(i.limited && l.some((e) => A(e.w).door === 2) ? "differs" : "opening");
	let m = (e) => {
		let t = e.w.c, n = Math.hypot(t[0] - e.from.x, t[1] - e.from.y) < 1, r = A(e.w).dir;
		return {
			...e.w,
			dir: !r || n ? r : 3 - r
		};
	};
	if (new Set(l.map((e) => Ni(m(e)))).size > 1) return p("differs");
	if (u.x === d.x && u.y === d.y) return p("unclear");
	let h = (e) => t <= e.s + .5 && n >= e.s + e.len - .5, g = l.length === 1 && h(l[0]);
	if (!g && l.some((e) => h(e) && i.noted.has(e.w._id))) return p("noted");
	let _ = {
		create: [],
		update: [],
		remove: []
	}, y = l.reduce((e, r) => Math.abs(r.s + r.len / 2 - (t + n) / 2) < Math.abs(e.s + e.len / 2 - (t + n) / 2) ? r : e), b = (e, t, n) => Math.hypot(e.w.c[0] - e.from.x, e.w.c[1] - e.from.y) < 1 ? [
		t.x,
		t.y,
		n.x,
		n.y
	] : [
		n.x,
		n.y,
		t.x,
		t.y
	];
	for (let e of l) {
		let r = [t - e.s > .5 ? [e.from, u] : null, e.s + e.len - n > .5 ? [d, e.to] : null].filter((e) => !!e).filter(([e, t]) => e.x !== t.x || e.y !== t.y).sort((e, t) => qi(t[0], t[1]) - qi(e[0], e[1]));
		r.length ? r.forEach(([t, n], r) => {
			let a = {
				...structuredClone(e.w),
				c: b(e, t, n)
			};
			r === 0 ? _.update.push(a) : _.create.push({
				...a,
				_id: i.newId()
			});
		}) : g || _.remove.push(e.w._id);
	}
	let x = Si(r, i.distance), S = r === "window" ? {
		sight: x.sight,
		light: x.light,
		threshold: x.threshold
	} : {
		door: x.door,
		ds: 0
	}, C = {
		...structuredClone(y.w),
		...S,
		c: b(y, u, d),
		_id: g ? y.w._id : i.newId()
	};
	return (g ? _.update : _.create).push(C), {
		edit: _,
		door: {
			from: u,
			to: d
		},
		path: [
			u,
			...l.slice(1).map((e) => Yi(e.from)),
			d
		]
	};
}
function ra(e, t, n, r) {
	let i = Xi(e);
	if ("run" in t) {
		let a = t.run.filter((e) => i[e]);
		if (!a.length) return null;
		let o = Qi(e, i, a[0]), s = new Set(a), c = o.links.flatMap((e, t) => s.has(e.w._id) ? [t] : []), l = o.links[c[0]], u = o.links[c.at(-1)], d = {
			from: Yi(l.from),
			to: Yi(u.to)
		}, f = c.filter((e, t) => t > 0 && e !== c[t - 1] + 1).length, p = o.closed && f === 1 && c[0] === 0 && c.at(-1) === o.links.length - 1;
		if (c.length !== s.size || f && !p) return {
			error: "apart",
			ghost: d
		};
		if (!p) return na(o, l.s, u.s + u.len, n, r, !0);
		let m = c.findIndex((e, t) => t > 0 && e !== c[t - 1] + 1), h = o.links[c[m]], g = o.links[c[m - 1]];
		return na(o, h.s - o.total, g.s + g.len, n, r, !0);
	}
	if ("at" in t) {
		let a = ta(e, i, t.at, r.tolerance)[0];
		if (!a) return null;
		let o = Qi(e, i, a._id), s = ea(o, t.at).s, c = r.width, l = s - c / 2, u = s + c / 2;
		if (r.grid) {
			let e = (e) => {
				let { p: t, link: n } = $i(o, e), i = Bi(n.w, t, r.grid);
				return i ? n.s + qi(n.from, i) : e;
			}, t = e(l), n = e(u), i = (e, t) => qi($i(o, e).p, $i(o, t).p);
			n - t > 1 && i(t, n) >= Math.min(c, i(l, u) * 1.2) * .75 && ([l, u] = [t, n]);
		}
		if (o.total <= u - l) return na(o, 0, o.total, n, r, !0);
		if (!o.closed) {
			let e = u - l, t = e / 10;
			if (l < -t && o.head || u > o.total + t && o.tail) return {
				error: "junction",
				ghost: {
					from: Yi($i(o, l).p),
					to: Yi($i(o, u).p)
				}
			};
			l < 0 && ([l, u] = [0, e]), u > o.total && ([l, u] = [o.total - e, o.total]);
		}
		for (let e = 0; e < 12 && qi($i(o, l).p, $i(o, u).p) < c * .6; e++) {
			let e = l - c * .05, t = u + c * .05;
			if (o.closed ? t - e >= o.total / 2 : e < 0 || t > o.total) break;
			l = e, u = t;
		}
		return na(o, l, u, n, r, !1);
	}
	return ia(e, i, t.from, t.to, n, r);
}
function ia(e, t, n, r, i, a) {
	let o = qi(n, r), s = {
		from: Yi(n),
		to: Yi(r)
	};
	if (o < 1) return {
		error: "unclear",
		ghost: s
	};
	let c = (n) => ta(e, t, n, a.tolerance).length > 0, l = a.tolerance * 1.5 / o, u = !1;
	for (let e = l; e <= 1 - l && !u; e += Math.max(l / 4, .001)) u = c(Ji(n, r, e));
	let d = ta(e, t, n, a.tolerance), f = ta(e, t, r, a.tolerance), p = Object.values(t).flatMap((e) => [e.p1, e.p2]), m = (e) => p.find((t) => qi(t, e) <= a.tolerance) ?? null;
	for (let s of d) {
		let c = Qi(e, t, s._id), l = ea(c, n), d = ea(c, r);
		if (l.d > a.tolerance || d.d > a.tolerance) continue;
		let [f, p] = l.s <= d.s ? [l.s, d.s] : [d.s, l.s];
		if (c.closed && p - f > c.total / 2 && ([f, p] = [p - c.total, f]), !u && (p - f > o * 2 || m(n) && m(r) && fi(m(n), t).length === 1 && fi(m(r), t).length === 1) || p - f < 1) continue;
		let h = (e) => {
			let { link: t } = $i(c, e), n = ((e - t.s) % c.total + c.total) % c.total;
			return n < a.tolerance ? e - n : t.len - n < a.tolerance ? e + t.len - n : e;
		};
		return na(c, h(f), h(p), i, a, !1);
	}
	if (u) return {
		error: d.length && f.length ? "apart" : "unclear",
		ghost: s
	};
	let h = (e, t) => t.length > 0 && !m(e);
	if (!d.some((n) => ea(Qi(e, t, n._id), r).d <= a.tolerance) && h(n, d) && h(r, f)) return {
		error: "apart",
		ghost: s
	};
	let g = m(n) ?? n, _ = m(r) ?? r, v = Ti([g, _], i, a.distance, a.newId);
	return v.length ? {
		edit: {
			create: v,
			update: [],
			remove: []
		},
		door: {
			from: Yi(g),
			to: Yi(_)
		}
	} : {
		error: "unclear",
		ghost: s
	};
}
function aa(e, t, n, r, i) {
	let a = e.find((e) => e._id === t);
	if (!a) return null;
	let [o, s, c, l] = a.c, u = Xi(e), d = [{
		x: o,
		y: s
	}, {
		x: c,
		y: l
	}].flatMap((n) => fi(n, u).filter((e) => e.wallId !== t).map((t) => e.find((e) => e._id === t.wallId))).find((e) => !A(e).door && v(e) !== "window");
	if (!d) return null;
	let f = A(a).door === 2 ? "secret" : A(a).door === 1 ? "door" : "window", p = "\0door", m = {
		...structuredClone(d),
		_id: p,
		c: [...a.c]
	}, h = e.map((e) => e._id === t ? m : e), g = Xi(h);
	if (!ta(h, g, r, i.tolerance).length) return null;
	let _ = Qi(h, g, p), y = _.links.find((e) => e.w._id === p), b = qi(y.from, n) <= qi(y.to, n), x = b ? y.s : y.s + y.len, S = b ? _.links.filter((e) => e.s >= y.s - 1e-6) : _.links.filter((e) => e.s <= y.s + 1e-6), C = _.closed ? _.links.filter((e) => !S.includes(e)).map((e) => ({
		...e,
		s: e.s + (b ? _.total : -_.total)
	})) : [], w = ea({
		..._,
		links: [...S, ...C]
	}, r);
	if (w.d > i.tolerance) return null;
	let T = Math.min(x, w.s), ee = Math.max(x, w.s);
	if (ee - T > Math.max(y.len, qi(n, r)) * 2) return {
		error: "unclear",
		ghost: {
			from: Yi(n),
			to: Yi(r)
		}
	};
	let E = na(_, T, ee, f, i, !0);
	if ("error" in E) return E;
	let D = (e, t) => e.c[0] === t.x && e.c[1] === t.y || e.c[2] === t.x && e.c[3] === t.y, O = [...E.edit.create, ...E.edit.update], te = O.find((e) => D(e, E.door.from) && D(e, E.door.to) && !!(A(e).door || v(e) === "window")), ne = {
		...structuredClone(a),
		c: te.c
	}, re = new Set(e.map((e) => e._id)), ie = new Set(E.edit.remove), ae = O.filter((e) => e !== te).map((e) => e._id === p ? {
		...e,
		_id: i.newId()
	} : e), k = ae.find((e) => !re.has(e._id) && Ni(e) === Ni(d));
	if (k) {
		let n = [...e.filter((e) => e._id !== t && !ie.has(e._id) && !ae.some((t) => t._id === e._id)), ...ae], r = (e, t) => n.filter((n) => D(n, {
			x: e,
			y: t
		})).length > 2, a = n.find((e) => e !== k && !A(e).door && v(e) !== "window" && !i.noted.has(e._id) && Ni(e) === Ni(k) && Fi(e, k) && [0, 2].some((t) => D(k, {
			x: e.c[t],
			y: e.c[t + 1]
		}) && !r(e.c[t], e.c[t + 1])));
		if (a) {
			let e = [0, 2].find((e) => D(k, {
				x: a.c[e],
				y: a.c[e + 1]
			})), t = k.c[0] === a.c[e] && k.c[1] === a.c[e + 1] ? [k.c[2], k.c[3]] : [k.c[0], k.c[1]], n = {
				...a,
				c: e === 0 ? [
					...t,
					a.c[2],
					a.c[3]
				] : [
					a.c[0],
					a.c[1],
					...t
				]
			};
			ae = [...ae.filter((e) => e !== k && e._id !== a._id), n];
		}
	}
	return {
		door: E.door,
		path: E.path,
		edit: {
			update: [ne, ...ae.filter((e) => re.has(e._id))],
			create: ae.filter((e) => !re.has(e._id)),
			remove: E.edit.remove.filter((e) => e !== p && e !== t)
		}
	};
}
// src/core/map/move-cost.ts
var oa = "difficultTerrain", sa = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function ca(e) {
	if (!sa(e) || !Array.isArray(e.behaviors)) return null;
	let t = {};
	for (let n of e.behaviors) if (sa(n) && n.type === "modifyMovementCost" && n.disabled !== !0 && sa(n.system) && sa(n.system.difficulties)) for (let [e, r] of Object.entries(n.system.difficulties)) typeof r == "number" && Number.isFinite(r) && (t[e] = Math.max(t[e] ?? 0, r));
	return Object.values(t).some((e) => e !== 1) ? t : null;
}
function la(e, t, n) {
	let r = (e) => {
		let r = !1;
		for (let i = 0, a = e.length - 1; i < e.length; a = i++) {
			let [o, s] = e[i], [c, l] = e[a];
			s > n != l > n && t < (c - o) * (n - s) / (l - s) + o && (r = !r);
		}
		return r;
	};
	return e.some((e) => e.reduce((e, t) => e !== r(t), !1));
}
function ua(e, t, n, r) {
	let i = null;
	for (let a of e) {
		let e = a.by ? a.by[n] : r ? void 0 : 2;
		e !== void 0 && la(a.polygons, t.x, t.y) && (i = i === null ? e : Math.max(i, e));
	}
	return i ?? 1;
}
// src/core/map/vendor/atlas-lighting/app/online/movement/wallCollision.ts
var da = 1e-6;
function fa(e, t) {
	let n = new Float64Array(e.length * 4);
	return e.forEach((e, t) => n.set(e, t * 4)), {
		lines: n,
		gap: t
	};
}
function pa(e, t, n, r, i, a, o) {
	let s = e - i, c = t - a, l = n * n + r * r, u = s * n + c * r;
	if (u >= 0) return null;
	let d = u * u - l * (s * s + c * c - o * o);
	if (d < 0) return null;
	let f = Math.max(0, (-u - Math.sqrt(d)) / l), p = s + n * f, m = c + r * f, h = Math.hypot(p, m);
	return h > 0 && p * n + m * r < -1e-9 * h * Math.sqrt(l) ? {
		t: f,
		nx: p / h,
		ny: m / h
	} : null;
}
function ma(e, t, n, r, i, a, o, s, c) {
	let l = o - i, u = s - a, d = l * l + u * u, f = d > 0 ? Math.max(0, Math.min(1, ((e - i) * l + (t - a) * u) / d)) : 0, p = e - (i + l * f), m = t - (a + u * f), h = Math.hypot(p, m);
	if (h < c) return h === 0 || p * n + m * r >= -1e-9 * h * Math.hypot(n, r) ? null : {
		t: 0,
		nx: p / h,
		ny: m / h
	};
	let g = null, _ = (e) => {
		e !== null && e.t <= 1 && (g === null || e.t < g.t) && (g = e);
	};
	if (d > 0) {
		let f = Math.sqrt(d), p = Math.sign((e - i) * -u + (t - a) * l), m = -u / f * p, h = l / f * p, g = (e - i) * m + (t - a) * h, v = n * m + r * h;
		if (v < -1e-9 * Math.hypot(n, r)) {
			let o = Math.max(0, (g - c) / -v), s = ((e + n * o - i) * l + (t + r * o - a) * u) / d;
			s >= 0 && s <= 1 && _({
				t: o,
				nx: m,
				ny: h
			});
		}
		_(pa(e, t, n, r, o, s, c));
	}
	return _(pa(e, t, n, r, i, a, c)), g;
}
function ha({ lines: e }, t, n, r) {
	let i = n.x - t.x, a = n.y - t.y;
	if (!(Math.hypot(i, a) > da)) return null;
	let o = Math.min(t.x, n.x) - r, s = Math.max(t.x, n.x) + r, c = Math.min(t.y, n.y) - r, l = Math.max(t.y, n.y) + r, u = null;
	for (let n = 0; n < e.length; n += 4) {
		let d = e[n], f = e[n + 1], p = e[n + 2], m = e[n + 3];
		if (Math.max(d, p) < o || Math.min(d, p) > s || Math.max(f, m) < c || Math.min(f, m) > l) continue;
		let h = ma(t.x, t.y, i, a, d, f, p, m, r);
		h !== null && (u === null || h.t < u.t) && (u = h);
	}
	return u;
}
function ga(e, t, n) {
	return ha(e, t, n, e.gap) === null;
}
// src/core/map/wall-collision.ts
function _a(e, t, n) {
	return e.flatMap((e) => {
		let r = C(e, n), i = _e(r);
		if (!i || !he(r, t) || !Yt(r)) return [];
		let a = A(r), o = Et(r);
		return [{
			id: String(e._id),
			seg: i,
			side: de(r),
			door: a.door,
			ds: a.ds,
			...o ? {
				band: o,
				plain: !a.door && !a.dir && v(r) === "wall"
			} : {}
		}];
	});
}
function va(e, [t, n, r, i]) {
	let a = r - t, o = i - n, s = a * a + o * o, c = s ? Math.max(0, Math.min(1, ((e.x - t) * a + (e.y - n) * o) / s)) : 0;
	return Math.hypot(e.x - t - a * c, e.y - n - o * c);
}
var ya = 1, ba = 2;
function xa(e, t) {
	if (!e.some((e) => e.band)) return {
		hard: e,
		vaults: Sa
	};
	let n = Ca.get(e);
	n || Ca.set(e, n = /* @__PURE__ */ new Map());
	let r = `${t.elevation}|${t.height}|${t.vault?.max}`, i = n.get(r);
	if (!i) {
		let a = [], o = [];
		for (let n of e) {
			let e = Fe(n.band, n.plain === !0, t);
			e === "block" ? a.push(n) : e === "vault" && o.push(n);
		}
		n.set(r, i = {
			hard: a,
			vaults: o
		});
	}
	return i;
}
var Sa = [], Ca = /* @__PURE__ */ new WeakMap();
function wa(e, t, n) {
	let r = n.x - t.x, i = n.y - t.y, a = [];
	for (let { seg: [n, o, s, c] } of e) {
		let e = s - n, l = c - o, u = r * l - i * e;
		if (Math.abs(u) < 1e-9) continue;
		let d = ((n - t.x) * l - (o - t.y) * e) / u, f = ((n - t.x) * i - (o - t.y) * r) / u;
		d > 1e-9 && d <= 1 + 1e-9 && f >= -1e-9 && f <= 1 + 1e-9 && !a.some((e) => Math.abs(e - d) < 1e-6) && a.push(d);
	}
	return a.length;
}
var Ta = 256, Ea = /* @__PURE__ */ new WeakMap();
function Da(e, t, n) {
	if (e.length < 48) return e;
	let r = (e, t) => [Math.floor((Math.min(e, t) - ba) / Ta), Math.floor((Math.max(e, t) + ba) / Ta)], i = Ea.get(e);
	if (!i) {
		i = /* @__PURE__ */ new Map();
		for (let t of e) {
			let [e, n] = r(t.seg[0], t.seg[2]), [a, o] = r(t.seg[1], t.seg[3]);
			for (let r = e; r <= n; r++) for (let e = a; e <= o; e++) {
				let n = `${r},${e}`, a = i.get(n);
				a ? a.push(t) : i.set(n, [t]);
			}
		}
		Ea.set(e, i);
	}
	let [a, o] = r(t.x, n.x), [s, c] = r(t.y, n.y), l = /* @__PURE__ */ new Set();
	for (let e = a; e <= o; e++) for (let t = s; t <= c; t++) for (let n of i.get(`${e},${t}`) ?? []) l.add(n);
	return [...l];
}
function Oa(e, t) {
	return e.filter((e) => (!e.side || (t.x - e.seg[0]) * e.side.x + (t.y - e.seg[1]) * e.side.y > 0) && va(t, e.seg) >= ya);
}
var ka = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
});
function Aa(e, t, n) {
	let r = Oa(Da(e, t, n), t), i = fa(r.map((e) => e.seg), ba);
	if (!r.length || ga(i, t, n)) return {
		at: n,
		by: null
	};
	let a = 0, o = 1;
	for (let e = 0; e < 32; e++) {
		let e = (a + o) / 2;
		ga(i, t, ka(t, n, e)) ? a = e : o = e;
	}
	let s = ka(t, n, o);
	return {
		at: ka(t, n, a),
		by: r.find((e) => !ga(fa([e.seg], ba), t, s)) ?? r[0]
	};
}
var ja = (e, t, n) => ga(fa(Oa(Da(e, t, n), t).map((e) => e.seg), ba), t, n);
function Ma(e, t, n, r, i = []) {
	let a = r * 3, o = Da(e, {
		x: n.x - a,
		y: n.y - a
	}, {
		x: n.x + a,
		y: n.y + a
	}), s = (e) => o.reduce((t, n) => Math.min(t, va(e, n.seg)), Infinity), c = r * .92, l = (n) => s(n) >= c && ja(e, t, n);
	if (l(n) && !i.length) return n;
	let u = i.find(l);
	if (u) return u;
	let d = Math.hypot(t.x - n.x, t.y - n.y) || 1, f = [n], p = n;
	for (let e = 0; e < 8; e++) {
		let e = null, r = c;
		for (let t of o) {
			let n = va(p, t.seg);
			n < r && (r = n, e = t);
		}
		if (!e) break;
		let [i, a, s, l] = e.seg, u = s - i, m = l - a, h = u * u + m * m, g = h ? Math.max(0, Math.min(1, ((p.x - i) * u + (p.y - a) * m) / h)) : 0, _ = p.x - i - u * g, v = p.y - a - m * g, y = Math.hypot(_, v), b = c - y + .5;
		p = y > .01 ? {
			x: p.x + _ / y * b,
			y: p.y + v / y * b
		} : {
			x: p.x + (t.x - n.x) / d * b,
			y: p.y + (t.y - n.y) / d * b
		}, f.push(p);
	}
	for (let e = r / 4; e <= Math.min(d, a); e += r / 4) f.push({
		x: n.x + (t.x - n.x) * e / d,
		y: n.y + (t.y - n.y) * e / d
	});
	let m = f.filter(l).sort((e, t) => Math.hypot(e.x - n.x, e.y - n.y) - Math.hypot(t.x - n.x, t.y - n.y))[0];
	if (m) return m;
	let h = n, g = s(n);
	for (let n of [...i, ...f]) {
		let r = s(n);
		r > g + .5 && ja(e, t, n) && (h = n, g = r);
	}
	return h;
}
// src/core/map/vendor/atlas-lighting/app/grid/hexGeometry.ts
var Na = Math.sqrt(3);
function Pa(e) {
	return e === "hex-horizontal" || e === "hex-vertical";
}
function Fa(e) {
	return e === "hex-horizontal" ? "flat" : "pointy";
}
function Ia(e, t, n, r) {
	return {
		orientation: Fa(e),
		size: t,
		originX: n,
		originY: r
	};
}
function La(e) {
	return e / Na;
}
function Ra(e) {
	let t = 2 * La(e.size);
	return e.orientation === "pointy" ? {
		width: e.size,
		height: t
	} : {
		width: t,
		height: e.size
	};
}
function za(e) {
	let { width: t, height: n } = Ra(e);
	return {
		x: e.originX + t / 2,
		y: e.originY + n / 2
	};
}
function Ba(e, t) {
	let n = La(e.size), r = za(e), i = t.x - r.x, a = t.y - r.y;
	return e.orientation === "pointy" ? {
		q: (Na / 3 * i - a / 3) / n,
		r: 2 / 3 * a / n
	} : {
		q: 2 / 3 * i / n,
		r: (-i / 3 + Na / 3 * a) / n
	};
}
function Va(e) {
	let t = -e.q - e.r, n = Math.round(e.q), r = Math.round(e.r), i = Math.round(t), a = Math.abs(n - e.q), o = Math.abs(r - e.r), s = Math.abs(i - t);
	return a > o && a > s ? n = -r - i : o > s && (r = -n - i), {
		q: n + 0,
		r: r + 0
	};
}
function Ha(e, t) {
	return Va(Ba(e, t));
}
function Ua(e, t) {
	let n = e.q - t.q, r = e.r - t.r;
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
// src/core/map/vendor/atlas-lighting/app/grid/gridDistance.ts
var Wa = 1e-6;
function Ga(e, t, n) {
	let r = Math.abs(t - e) / n, i = Math.round(r);
	return Math.abs(r - i) < Wa ? i : r;
}
function Ka(e, t, n) {
	if (Pa(e.type)) {
		let n = Ia(e.type, e.size, e.offsetX ?? 0, e.offsetY ?? 0), r = t.map((e) => Ha(n, e)), i = 0;
		for (let e = 1; e < r.length; e++) i += Ua(r[e - 1], r[e]);
		return i;
	}
	let r = 0, i = 0, a = 0;
	for (let n = 1; n < t.length; n++) {
		let o = Ga(t[n - 1].x, t[n].x, e.size), s = Ga(t[n - 1].y, t[n].y, e.size);
		r += Math.abs(o - s), i += Math.min(o, s), a += Math.hypot(o, s);
	}
	switch (n) {
		case "euclidean": return a;
		case "alternating": return r + i + Math.floor(i / 2);
		case "equidistant": return r + i;
	}
}
// src/core/map/path-cost.ts
var qa = {
	type: "square",
	size: 1
};
function Ja(e, t, n, r, i = 0) {
	if (r === "euclidean") return {
		cells: Math.hypot(e, t, n),
		walked: i
	};
	let [a, o, s] = [
		Math.abs(e),
		Math.abs(t),
		Math.abs(n)
	].sort((e, t) => t - e);
	if (r === "equidistant") return {
		cells: a,
		walked: i
	};
	let c = i + o + s / 2;
	return {
		cells: a + Math.floor(c / 2 + 1e-9) - Math.floor(i / 2 + 1e-9),
		walked: c
	};
}
function Ya(e, t, n, r, i = !1, a = [], o) {
	let s = 0, c = 0, l = 0, u = 0, d = wt(e), f = ye(e), p = d && t[0] ? S(e, t[0]) : null;
	for (let i = 1; i < t.length; i++) {
		let m = t[i - 1], h = t[i], g = (a[i] ?? 0) - (a[i - 1] ?? 0), _ = (e) => ({
			x: m.x + (h.x - m.x) * e,
			y: m.y + (h.y - m.y) * e
		}), v = [], y;
		if (d) {
			let t = Math.max(1, Math.ceil(Math.hypot(h.x - m.x, h.y - m.y) / (f / 4)));
			for (let n = 1; n <= t; n++) {
				let i = S(e, _(n / t));
				p && i.i === p.i && i.j === p.j || (p = i, v.push(r(b(e, i))));
			}
			y = [v.length, 0];
		} else {
			let t = S(e, m), n = S(e, h);
			y = [Math.abs(n.j - t.j), Math.abs(n.i - t.i)];
			let i = Math.max(y[0], y[1]);
			for (let e = 1; e <= i; e++) v.push(r(_(e / i)));
		}
		let x = Ja(y[0], y[1], g, n, l);
		l = x.walked, s += x.cells, v.length ? c += x.cells * (v.reduce((e, t) => e + t - 1, 0) / v.length) : x.cells && (c += x.cells * (r(h) - 1)), o && (u += o(m, h, i));
	}
	return {
		cells: s,
		cost: s + c + u + (i ? s : 0),
		extra: c,
		...u ? { vault: u } : {}
	};
}
function Xa(e, t) {
	if (wt(e)) return Ne(e, t);
	let n = ye(e);
	return Ka(qa, t.map((e) => ({
		x: e.x / n,
		y: e.y / n
	})), e.diagonals ?? "equidistant");
}
// src/core/map/vendor/routinglib/pathfinder.ts
var Za = class {
	items = [];
	pushed = 0;
	less(e, t) {
		let n = this.items[e], r = this.items[t];
		return n.value.estimated < r.value.estimated || n.value.estimated === r.value.estimated && n.order < r.order;
	}
	swap(e, t) {
		let n = this.items[e];
		this.items[e] = this.items[t], this.items[t] = n;
	}
	push(e) {
		this.items.push({
			value: e,
			order: this.pushed++
		});
		for (let e = this.items.length - 1; e > 0;) {
			let t = e - 1 >> 1;
			if (!this.less(e, t)) break;
			this.swap(e, t), e = t;
		}
	}
	pop() {
		let e = this.items[0], t = this.items.pop();
		if (e && t && this.items.length) {
			this.items[0] = t;
			for (let e = 0;;) {
				let t = e * 2 + 1, n = t + 1, r = e;
				if (t < this.items.length && this.less(t, r) && (r = t), n < this.items.length && this.less(n, r) && (r = n), r === e) break;
				this.swap(e, r), e = r;
			}
		}
		return e?.value;
	}
}, Qa = class {
	nextNodes = new Za();
	previousNodes = /* @__PURE__ */ new Set();
	best = /* @__PURE__ */ new Map();
	expanded = 0;
	space;
	constructor(e, t) {
		this.space = e, this.nextNodes.push({
			node: t,
			cost: 0,
			estimated: e.estimate(t),
			previous: null
		});
	}
	step() {
		let e = this.nextNodes.pop();
		for (; e && this.previousNodes.has(this.space.id(e.node));) e = this.nextNodes.pop();
		if (!e) return null;
		if (this.space.isTarget(e.node)) return e;
		this.previousNodes.add(this.space.id(e.node)), this.expanded++;
		for (let t of this.space.neighbors(e.node, (e) => this.previousNodes.has(e))) {
			let n = e.cost + this.space.cost(e.node, t), r = this.space.id(t);
			(this.best.get(r) ?? Infinity) <= n || (this.best.set(r, n), this.nextNodes.push({
				node: t,
				cost: n,
				estimated: n + this.space.estimate(t),
				previous: e
			}));
		}
	}
	postProcessResult(e) {
		let t = [], n = e;
		for (; n;) t.length >= 2 && this.space.shortcut(n.node, t[t.length - 1], t[t.length - 2]) && t.pop(), t.push(n.node), n = n.previous;
		return t.reverse();
	}
};
function $a(e) {
	let { from: t, to: n, grid: r, rule: i, blockers: a, multiplier: o } = e, s = !!r && wt(r), c = r ? ye(r) : e.cell, l = s ? S(r, n) : {
		i: 0,
		j: 0
	}, u = s ? (() => {
		let e = b(r, l);
		return {
			x: n.x - e.x,
			y: n.y - e.y
		};
	})() : {
		x: 0,
		y: 0
	}, d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = (e) => {
		let t = `${e.i},${e.j}`, i = d.get(t);
		if (!i) {
			let a = s ? b(r, e) : {
				x: n.x + e.j * c,
				y: n.y + e.i * c
			};
			i = {
				id: t,
				i: e.i,
				j: e.j,
				at: {
					x: a.x + u.x,
					y: a.y + u.y
				}
			}, d.set(t, i);
		}
		return i;
	}, m = {
		id: "start",
		i: 0,
		j: 0,
		at: t
	}, h = p(l), g = (t) => t.x >= 0 && t.y >= 0 && t.x <= e.width && t.y <= e.height, _ = (e) => {
		let t = [];
		for (let n = -1; n <= 1; n++) for (let r = -1; r <= 1; r++) (n || r) && t.push(p({
			i: e.i + n,
			j: e.j + r
		}));
		if (!s) return t;
		let n = p(e).at, r = (e) => Math.hypot(e.at.x - n.x, e.at.y - n.y);
		return t.sort((e, t) => r(e) - r(t)).slice(0, 6);
	}, v = () => {
		if (s) {
			let e = S(r, {
				x: t.x - u.x,
				y: t.y - u.y
			});
			return [p(e), ..._(e)];
		}
		let e = Math.floor((t.y - n.y) / c), i = Math.floor((t.x - n.x) / c), a = [];
		for (let n = -1; n <= 2; n++) for (let r = -1; r <= 2; r++) {
			let o = p({
				i: e + n,
				j: i + r
			});
			Math.max(Math.abs(o.at.x - t.x), Math.abs(o.at.y - t.y)) <= c * 1.5 && a.push(o);
		}
		return a;
	}, y = (e) => {
		let t = f.get(e.id);
		return t === void 0 && f.set(e.id, t = o(e.at)), t;
	}, x = (t) => r ? Ya(r, t, i, o, !1, [], e.toll).cost : t.reduce((e, n, r) => r ? e + Math.hypot(n.x - t[r - 1].x, n.y - t[r - 1].y) / c : 0, 0), C = i === "euclidean" ? Math.SQRT2 : i === "alternating" ? 1.5 : 1.0001, w = new Qa({
		id: (e) => e.id,
		neighbors: (e, t) => (e === m ? v() : _(e)).filter((n) => !t(n.id) && g(n.at) && ja(a, e.at, n.at)),
		cost: (t, n) => (t === m ? Math.hypot(n.at.x - t.at.x, n.at.y - t.at.y) / c : !s && t.i !== n.i && t.j !== n.j ? C : 1) * y(n) + (e.toll?.(t.at, n.at) ?? 0),
		estimate: (e) => {
			let t = Math.abs(e.at.x - n.x) / c, r = Math.abs(e.at.y - n.y) / c;
			return (s || i === "euclidean" ? Math.hypot(t, r) : Math.max(t, r) + (i === "alternating" ? Math.min(t, r) * .5 : 0)) * 1.001;
		},
		isTarget: (e) => e === h,
		shortcut: (e, t, n) => ja(a, e.at, n.at) && x([e.at, n.at]) <= x([
			e.at,
			t.at,
			n.at
		]) + 1e-6
	}, m), T = g(n) && _(l).some((e) => ja(a, e.at, n)) ? void 0 : null;
	return {
		get expanded() {
			return w.expanded;
		},
		run(e) {
			for (; T === void 0;) {
				for (let e = 0; e < 32 && T === void 0; e++) {
					let e = w.step();
					e === null || w.expanded >= 8e3 ? T = null : e && (T = w.postProcessResult(e).map((e) => e === h ? n : e.at));
				}
				if (e !== void 0 && performance.now() >= e) break;
			}
			return T;
		}
	};
}
// src/core/map/party-follow.ts
function eo(e, t) {
	let n = e[0] ? [e[0]] : [];
	for (let r = 1; r < e.length; r++) {
		let i = e[r - 1], a = e[r], o = Math.max(1, Math.round(Math.hypot(a.x - i.x, a.y - i.y) / t));
		for (let e = 1; e <= o; e++) n.push({
			x: i.x + (a.x - i.x) * e / o,
			y: i.y + (a.y - i.y) * e / o
		});
	}
	return n;
}
function to(e, t, n = []) {
	let r = e.length - 1, i = r - t;
	if (i >= 0) return e.slice(0, i + 1);
	let a = n[t - r - 1];
	return r > 0 && a ? [a] : null;
}
// src/stores/map-movement.ts
var no = (e) => e instanceof Error ? e.message : String(e), ro = Xe("map-movement", () => {
	let e = l(), t = i(), n = Ze(), r = yt(), o = (t) => (e.current?.walls ?? []).find((e) => e._id === t) ?? null;
	async function u(n, r) {
		let i = o(n);
		if (!i) return !1;
		let a = A(i);
		if (!a.door || a.ds === r || a.door === 2 && e.local?.sight === "limited") return !1;
		if (e.readOnly) return t.error("这个窗口只能查看，不能开关门"), !1;
		let s = e.undoMark();
		try {
			await e.editWall(n, { ds: r });
		} catch (e) {
			return t.error(`门没改成：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		xt({ kind: "door" });
		let c = r === 1 ? kt.value?.actions.find((e) => e.door === n)?.go : void 0;
		if (c) {
			let t = e.undoMark(), n = await c();
			e.joinSteps(t);
			let r = e.undoMark();
			r && r !== t && n && Ct.set(r, n);
		}
		return e.undoToast(r === 2 ? "门锁上了" : r === 1 ? "门开了" : a.ds === 2 ? "门解锁了" : "门关上了", s), !0;
	}
	let d = () => {
		let t = e.current?.grid;
		return {
			size: t?.size || 100,
			distance: t?.distance || 5
		};
	}, p = () => e.local?.sight === "limited", m = (t, n) => {
		let r = ve(e.current);
		return {
			...t,
			c: [
				t.c[0] + n * r.x,
				t.c[1] + n * r.y,
				t.c[2] + n * r.x,
				t.c[3] + n * r.y
			]
		};
	}, h = () => (e.current?.walls ?? []).filter((t) => he(t, e.level?._id) && _e(t)).map((e) => m(e, -1));
	function g() {
		let t = /* @__PURE__ */ new Set(), n = e.current?._id, r = (e) => {
			if (Array.isArray(e)) {
				e.forEach(r);
				return;
			}
			if (!e || typeof e != "object") return;
			let i = e;
			i.kind === "embedded" && i.field === "walls" && i.scene === n ? t.add(String(i.id)) : Object.values(i).forEach(r);
		};
		return r([e.wholeMap?.noteLinks, e.wholeMap?.relLinks]), t;
	}
	function _(t) {
		let n = e.scenes.find((e) => e._id === t.scene);
		if (!n) return [];
		let r = ve(e.asWritten(n));
		return (n.walls ?? []).filter((e) => he(e, t.level) && _e(e)).map((e) => ({
			...e,
			c: [
				e.c[0] - r.x,
				e.c[1] - r.y,
				e.c[2] - r.x,
				e.c[3] - r.y
			]
		}));
	}
	async function y(n, r, i) {
		if (e.readOnly) return t.error("这个窗口只能查看，不能改墙"), !1;
		if (!n.create.length && !n.update.length && !n.remove.length) return !1;
		let a = e.undoMark();
		try {
			await e.applyWallBatch(n, {
				canvas: !0,
				...i ? { scene: i } : {}
			});
		} catch (e) {
			return t.error(`墙没改成：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		xt({ kind: "walls" }), r && e.undoToast(r, a);
		let o = new Set([...n.create, ...n.update].map((e) => e._id)), s = e.sceneObjects.items.filter((e) => e.collection === "walls" && o.has(e.id) && !e.checked);
		return s.length && e.setHidden(s.reduce((e, t) => c(new Set(e), t, !0), [...e.hiddenKeys])), !0;
	}
	let x = (e = [], t = [], n = []) => ({
		update: e,
		create: t,
		remove: n
	}), S = (t) => ((t ? e.scenes.find((e) => e._id === t.scene) : e.current)?.levels?.length ?? 0) > 1 ? (t ? t.level : e.level?._id) ?? void 0 : void 0, T = (t) => a(t ? e.scenes.find((e) => e._id === t.scene) : e.current, t ? t.level : e.level?._id), E = (e, t) => ({
		bottom: e.bottom + T(t),
		top: e.top + T(t)
	}), D = (t) => t ? e.scenes.find((e) => e._id === t.scene)?.grid?.distance || 5 : d().distance, O = (e, t, n = {}) => {
		let r = Ti(e, t, D(n.at), B, S(n.at));
		return n.side && (r = Ei(r, n.side)), n.locked && (r = r.map((e) => A(e).door ? {
			...e,
			ds: 2
		} : e)), n.height && (r = r.map((e) => He(e, E(n.height, n.at)))), y(x([], r), null, n.at?.scene);
	};
	function te(t, n) {
		let r = e.scenes.find((e) => e._id === t.at.scene), i = r ? oe(r) : null;
		return {
			tolerance: t.tolerance,
			width: i?.size || 100,
			distance: i?.distance || 5,
			noted: g(),
			limited: p(),
			grid: t.grid && i ? i : null,
			newId: n
		};
	}
	let re = (e, t, n) => ra(_(n.at), e, t, te(n, () => "preview"));
	async function k(e, t, n) {
		if (!e) return null;
		if ("error" in e) return { error: e.error };
		let r = S(t.at), { from: i, to: a } = e.door, o = (e) => e.c[0] === i.x && e.c[1] === i.y && e.c[2] === a.x && e.c[3] === a.y, s = (e) => e.c[0] === a.x && e.c[1] === a.y && e.c[2] === i.x && e.c[3] === i.y, c = [...e.edit.create, ...e.edit.update].find((e) => o(e) || s(e)), l = (n) => ({
			...n,
			...t.locked && n === c && A(n).door ? { ds: 2 } : {},
			...r && !n.levels && e.edit.create.includes(n) ? { levels: [r] } : {}
		});
		return await y({
			...e.edit,
			create: e.edit.create.map(l),
			update: e.edit.update.map(l)
		}, n ?? null, t.at.scene) ? { id: c?._id ?? "" } : { error: "failed" };
	}
	let se = (e, t, n) => k(ra(_(n.at), e, t, te(n, B)), n), ce = (e, t, n, r) => aa(_(r.at), e, t, n, te(r, () => "preview")), le = (e, t, n, r) => k(aa(_(r.at), e, t, n, te(r, B)), r, "改了门的宽度");
	function fe(e, n) {
		let r = Li(h(), e, n);
		return r ? y(r, "挪了拐点") : (t.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1));
	}
	function pe(e) {
		let t = h().find((t) => t._id === e);
		if (!t) return Promise.resolve(!1);
		let n = C(t, p()), r = A(n).door, i = !r && v(n) === "window";
		return y(r ? Ii(h(), e, g()) : i ? Ui(h(), e, g()) : x([], [], [e]), r ? "删掉了门" : i ? "删掉了窗" : "删掉了一段墙");
	}
	let me = (e) => {
		let t = new Set(e);
		return h().filter((e) => t.has(e._id));
	}, ge = (e, t, n) => y(x(me(e).flatMap((e) => {
		let n = {
			...e,
			...t(e)
		};
		return JSON.stringify(n) === JSON.stringify(e) ? [] : [n];
	})), e.length > 1 ? `${n}（${e.length} 段）` : n);
	function ye(e, n) {
		let r = (e) => ge(e, () => Si(n, d().distance), "换了墙的种类");
		if (e.length < 2 || n !== "door" && n !== "secret" && n !== "window") return r(e);
		let i = be(me(e));
		if (i.every((e) => e.length === 1)) return r(e);
		let a = h(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set();
		for (let e of i) {
			let r = e.length === 1 ? x(a.filter((t) => t._id === e[0]).map((e) => ({
				...e,
				...Si(n, d().distance)
			}))) : (() => {
				let t = ra(a, { run: e }, n, {
					tolerance: 0,
					width: 0,
					distance: d().distance,
					noted: g(),
					limited: p(),
					grid: null,
					newId: B
				});
				return !t || "error" in t ? t ? t.error : "unclear" : t.edit;
			})();
			if (typeof r == "string") return t.push("info", Ki[r]), Promise.resolve(!1);
			for (let e of r.create) s.set(e._id, e);
			for (let e of r.update) (s.has(e._id) ? s : o).set(e._id, e);
			for (let e of r.remove) c.add(e), o.delete(e), s.delete(e);
			let i = new Map([...r.update, ...r.create].map((e) => [e._id, e]));
			a = [...a.filter((e) => !r.remove.includes(e._id) && !i.has(e._id)), ...i.values()];
		}
		return y({
			create: [...s.values()],
			update: [...o.values()],
			remove: [...c]
		}, `换了墙的种类（${e.length} 段）`);
	}
	function be(e) {
		let t = (e) => [`${e.c[0]},${e.c[1]}`, `${e.c[2]},${e.c[3]}`], n = new Set(e), r = [];
		for (let i of e) {
			if (!n.delete(i)) continue;
			let e = [i];
			for (let r = 0; r < e.length; r++) for (let i of [...n]) t(i).some((n) => t(e[r]).includes(n)) && (n.delete(i), e.push(i));
			r.push(e.map((e) => e._id));
		}
		return r;
	}
	let xe = (e, t, n) => ge(e, (e) => {
		let r = (n === 30 || n === 40) && (t === "sight" || t === "light"), i = e.threshold ?? {};
		return {
			[t]: n,
			...r && i[t] == null ? { threshold: {
				attenuation: !0,
				...i,
				[t]: 2 * d().distance
			} } : {}
		};
	}, "改了墙的阻挡"), j = (e, t) => ge(e, (e) => ({ flags: He(e, t && E(t)).flags }), "改了墙高"), Se = (e) => {
		let t = Et(e), n = T();
		return t ? {
			bottom: t[0] - n,
			top: t[1] - n
		} : null;
	}, M = (e) => ge(e, (e) => A(e).dir ? { dir: Ri(e).dir } : {}, "换了挡路的一边"), Ce = (e, t) => ge(e, (e) => A(C(e, p())).door ? { ds: t } : {}, t === 2 ? "门锁上了" : t === 1 ? "门开了" : "门关上了");
	function we(e, n, r) {
		let i = h().find((t) => t._id === e);
		if (!i) return Promise.resolve(!1);
		let a = Vi(i, n, B);
		if ("error" in a) return t.push("info", "切口太靠端头了"), Promise.resolve(!1);
		if (!r) return y(a, "断开了墙");
		let o = [...a.update, ...a.create], s = a.create[0], c = Li(o, s.c[0] === i.c[0] && s.c[1] === i.c[1] ? {
			x: s.c[2],
			y: s.c[3]
		} : {
			x: s.c[0],
			y: s.c[1]
		}, r);
		if (!c) return t.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1);
		let l = new Map(c.update.map((e) => [e._id, e]));
		return y({
			create: a.create.map((e) => l.get(e._id) ?? e),
			update: a.update.map((e) => l.get(e._id) ?? e),
			remove: []
		}, "拉出了一个拐点");
	}
	let Te = {
		junction: "这里不是正好两段，并不了",
		differs: "两边设置不一样（种类、阻挡、楼层或朝向），没有并",
		noted: "两边都挂着笔记或关联，没有并"
	};
	function De(e) {
		let n = Hi(h(), e, g());
		return "error" in n ? (t.push("info", Te[n.error]), Promise.resolve(!1)) : y(n, "并成了一段");
	}
	function Oe(e) {
		if (e.length === 1) return pe(e[0]);
		let t = h(), n = new Set(e), r = x(), i = /* @__PURE__ */ new Map();
		for (let a of e) {
			let e = t.find((e) => e._id === a);
			if (!e) continue;
			let o = C(e, p()), s = A(o).door, c = !s && v(o) === "window", l = s || c ? (s ? Ii : Ui)(t.filter((e) => e._id === a || !n.has(e._id)), a, g()) : x([], [], [a]), u = l.update.some((e) => n.has(e._id)) ? x([], [], [a]) : l;
			for (let e of u.update) i.set(e._id, e);
			for (let e of u.remove) r.remove.push(e), i.delete(e);
			t = t.filter((e) => !u.remove.includes(e._id)).map((e) => i.get(e._id) ?? e);
		}
		return r.update = [...i.values()], y(r, `删掉了 ${e.length} 段墙`);
	}
	let ke = (e) => {
		let t = d().size;
		return y(x([], me(e).map((e) => ({
			...structuredClone(e),
			_id: B(),
			c: e.c.map((e) => e + t)
		}))), "复制了墙");
	}, Ae = z(() => {
		let t = e.current;
		if (!t) return [];
		let n = ve(t), r = t.grid?.size || 100, i = e.level?._id, a = [];
		for (let e of t.regions ?? []) {
			let t = ca(e), o = Array.isArray(e.levels) ? e.levels : [];
			if (!t || i && o.length && !o.includes(i)) continue;
			let s;
			try {
				s = w(Array.isArray(e.shapes) ? e.shapes : [], r, (e, t) => [e - n.x, t - n.y]);
			} catch (t) {
				console.warn("[trpg-assistant] 困难地形区域形状算不出，当没有", e._id, t);
				continue;
			}
			a.push({
				polygons: s,
				by: t,
				shown: !(p() && e.hidden === !0)
			});
		}
		for (let t of e.sceneLayers) {
			let n = t.features.filter((e) => e.properties?.[oa] === !0), r = n.length ? bt(e.base, t) : null;
			if (r) for (let i of n) {
				let n = i.geometry, o = n?.type === "Polygon" ? [n.coordinates] : n?.type === "MultiPolygon" ? n.coordinates : [];
				if (!o.length) continue;
				let s = t.secretField && i.properties?.[t.secretField] === !0 || Ht(e.hiddenKeys, t, i);
				a.push({
					polygons: o.map((e) => e.map((e) => e.map((e) => r(e[0], e[1])))),
					by: null,
					shown: !s
				});
			}
		}
		return a;
	}), N = ft(), je = ue(), Me = z(() => N.specs?.movement ?? null);
	function Ne(e) {
		let t = Ee(e);
		if (!t.personId) return t.runtime?.moves ?? null;
		let n = je.rows.find((e) => e.id === t.personId);
		return n?.moves ?? (n?.speed == null ? null : { [Me.value?.modes[0]?.id ?? ""]: n.speed });
	}
	let Fe = (e) => Ye(Me.value, Ne(e)), Ie = (e) => vt(Fe(e), Me.value, e.movementAction), Le = (t) => e.current ? N.spot(e.current._id, t)?.token ?? null : null;
	function Re(e) {
		let t = e.flatMap((e) => {
			let t = Le(e);
			return t ? [Fe(t)] : [];
		});
		return (t[0] ?? []).filter((e) => t.every((t) => t.some((t) => t.id === e.id)));
	}
	async function ze(n, r) {
		let i = e.current?._id, a = n.flatMap((e) => {
			let t = Le(e);
			return t && i && Ie(t)?.id !== r ? [{
				scene: i,
				id: e,
				token: {
					...t,
					movementAction: r
				}
			}] : [];
		});
		if (!a.length) return !0;
		try {
			return await e.writeTokens(a), !0;
		} catch (e) {
			return t.error(`没改成：${no(e)}`), !1;
		}
	}
	let Be = z(() => e.local?.moveStyle[e.current?._id ?? ""] ?? (h().length ? "tactical" : "free"));
	function P(t) {
		let n = e.current?._id;
		e.local && n && (e.local.moveStyle[n] = t);
	}
	let F = {
		key: "",
		list: []
	}, Ue = z(() => {
		let t = e.current ? _a(h(), e.level?._id, p()) : [], n = `${e.current?._id}|${e.level?._id}|${p()}|${JSON.stringify(t)}`;
		return n !== F.key && (F = {
			key: n,
			list: t
		}), F.list;
	}), We = z(() => e.gridOn?.diagonals ?? "equidistant"), Ge = (e) => ({
		width: Number(e.width ?? 1),
		height: Number(e.height ?? 1),
		...typeof e.shape == "number" ? { shape: e.shape } : {}
	}), Ke = (e, t, n) => (r) => {
		let i = f({
			x: 0,
			y: 0,
			...t
		}, e), a = ne({
			x: r.x - i.width / 2,
			y: r.y - i.height / 2,
			...t
		}, e).map((t) => ua(Ae.value, b(e, t), n?.id ?? Me.value?.modes[0]?.id ?? "", n?.airborne ?? !1));
		return a.length ? Math.max(...a) : 1;
	}, L = (t) => f({
		x: 0,
		y: 0,
		...t
	}, oe(e.current));
	function R(t, n, r) {
		let i = e.current, a = ve(i), o = N.placeAt(i._id, t, n, r), s = L(n);
		return {
			x: o.x - a.x + s.width / 2,
			y: o.y - a.y + s.height / 2
		};
	}
	let Je = z({
		get: () => e.local?.route !== !1,
		set: (t) => {
			e.local && (e.local.route = t);
		}
	}), Xe = {
		for: [],
		byKey: /* @__PURE__ */ new Map()
	};
	function Qe(t, i) {
		let a = n.workspace ? r.svc().rules.get(n.workspace.ruleId)?.family ?? null : null, o = e.gridOn, s = Ft(ie(a), o?.units ?? "", i, Math.max(t.width, t.height)), { hard: c, vaults: l } = xa(Ue.value, s);
		if (!l.length || !s.vault || !o?.distance) return { hard: c };
		let u = s.vault.cost / o.distance;
		return {
			hard: c,
			toll: (e, t) => wa(l, e, t) * u
		};
	}
	function $e(t, n, r, i, a) {
		let o = [
			Ue.value,
			Ae.value,
			We.value,
			e.gridOn,
			e.current?._id
		];
		(o.some((e, t) => e !== Xe.for[t]) || Xe.byKey.size > 200) && (Xe = {
			for: o,
			byKey: /* @__PURE__ */ new Map()
		});
		let s = L(r), c = [
			t.x,
			t.y,
			n.x,
			n.y,
			s.width,
			s.height,
			i?.id,
			a
		].join(), l = Xe.byKey.get(c);
		if (!l) {
			let o = e.gridOn, u = ve(e.current), d = Qe(r, a);
			l = $a({
				from: t,
				to: n,
				grid: o,
				cell: Math.max(1, Math.min(s.width, s.height)),
				rule: We.value,
				blockers: d.hard,
				...d.toll ? { toll: d.toll } : {},
				width: u.width,
				height: u.height,
				multiplier: o ? Ke(o, r, i) : () => 1
			}), Xe.byKey.set(c, l);
		}
		return l;
	}
	function et(t, n, r, i, a, o) {
		let s = [t], c = !1;
		for (let t of n) {
			let n = s.at(-1), l = o + (t.up ?? 0), { hard: u } = Qe(r, l);
			if (ja(u, n, t)) {
				s.push(t);
				continue;
			}
			if (Je.value && a.route !== !1) {
				let e = $e({
					x: n.x,
					y: n.y
				}, {
					x: t.x,
					y: t.y
				}, r, i, l).run(a.deadline);
				if (e === void 0) c = !0;
				else if (e) {
					s.push(...e.slice(1, -1).map((e) => ({
						...e,
						...n.up ? { up: n.up } : {}
					})), t);
					continue;
				}
			}
			let d = Aa(u, n, t), f = L(r), p = e.gridOn?.size ?? 0, m = [];
			if (a.snap && p) {
				for (let e = -2; e <= 2; e++) for (let t = -2; t <= 2; t++) {
					let n = R({
						x: d.at.x + e * p / 2,
						y: d.at.y + t * p / 2
					}, r, !0);
					m.some((e) => e.x === n.x && e.y === n.y) || m.push(n);
				}
				m.sort((e, t) => Math.hypot(e.x - d.at.x, e.y - d.at.y) - Math.hypot(t.x - d.at.x, t.y - d.at.y));
			}
			let h = Ma(u, n, d.at, Math.min(f.width, f.height) / 2, m);
			return Math.hypot(h.x - n.x, h.y - n.y) > .5 && s.push({
				x: h.x,
				y: h.y,
				...t.up ? { up: t.up } : {}
			}), {
				path: s,
				by: d.by,
				...c ? { pending: c } : {}
			};
		}
		return {
			path: s,
			by: null
		};
	}
	function tt(t, n, r, i) {
		let a = e.gridOn;
		if (!a) return {
			cost: null,
			distance: null,
			units: "",
			band: null
		};
		let o = Ya(a, t, We.value, Ke(a, n, r), r?.surcharge ?? !1, t.map((e) => (e.up ?? 0) / (a.distance || 5)), (e, r, a) => Qe(n, i + (t[a].up ?? 0)).toll?.(e, r) ?? 0), s = Math.round(o.cost * a.distance * 10) / 10;
		return {
			cost: o,
			distance: s,
			units: a.units,
			band: r && ot(a.units) ? I(s, r.feet) : null
		};
	}
	function nt(t, n, r) {
		let i = Le(t);
		if (!i || !n.length) return null;
		let a = Ge(i), o = Pe(e.current, i), s = Ie(i), c = n.at(-1).up ?? 0, l = {
			...R(n.at(-1), a, r.snap),
			...c ? { up: c } : {}
		};
		if (!r.tactical) return {
			subject: it(i),
			token: i,
			box: a,
			path: [o, l],
			want: l,
			mode: s,
			cost: null,
			distance: null,
			units: "",
			band: null,
			by: null
		};
		let u = Number(i.elevation) || 0, d = et(o, [...n.slice(0, -1), l], a, s, r, u);
		return {
			subject: it(i),
			token: i,
			box: a,
			path: d.path,
			want: l,
			mode: s,
			...tt(d.path, a, s, u),
			by: d.by,
			...d.pending ? { pending: !0 } : {}
		};
	}
	let it = (e) => {
		let t = Ee(e).personId;
		return {
			kind: "token",
			tokenId: e._id,
			...t ? { personId: t } : {}
		};
	}, at = z({
		get: () => !!e.local?.follow,
		set: (t) => {
			e.local && (e.local.follow = t);
		}
	});
	function st() {
		at.value && (at.value = !1, t.push("info", "自动跟随已关"));
	}
	let ct = z(() => new Map(Ve(e.wholeMap ?? {}).flatMap((e) => {
		let t = Ee(e.token).personId;
		return t && !e.folded ? [[t, `${e.scene}|${e.token.level ?? ""}`]] : [];
	}))), lt = z(() => N.teams.flatMap((t) => {
		let n = /* @__PURE__ */ new Map();
		for (let e of t.ids) {
			let t = ct.value.get(e);
			t && n.set(t, [...n.get(t) ?? [], e]);
		}
		return [...n].flatMap(([n, r]) => r.length > 1 ? [[Nt(e.wholeMap, t, (e) => r.includes(e)), n]] : []);
	}));
	s(lt, (t, n) => {
		!e.stepping && n.some(([e, t]) => {
			let n = ct.value.get(e);
			return !!n && n !== t;
		}) && st();
	}, { flush: "sync" });
	function ut(t) {
		let n = t ? N.teams.find((e) => e.ids.includes(t)) : void 0;
		if (!n) return null;
		let r = N.stateOfTeam(n.who).here, i = n.ids.flatMap((e) => r.find((t) => Ee(t.token).personId === e)?.token ?? []);
		if (i.length < 2) return null;
		let a = Nt(e.wholeMap, n, (e) => i.some((t) => Ee(t).personId === e));
		return {
			leader: a === t,
			followers: i.filter((e) => Ee(e).personId !== a)
		};
	}
	function dt(t, n) {
		let r = ut(Ee(t.token).personId), i = oe(e.current), a = e.current, o = {
			plans: [],
			lagged: []
		};
		if (!r?.leader || !a) return o;
		let s = t.path[0], c = t.path.at(-1);
		if (Math.hypot(c.x - s.x, c.y - s.y) <= .5) return o;
		let l = eo(t.path, i?.size ?? 100), u = r.followers.filter((e) => e.locked !== !0), d = u.map((e) => Pe(a, e)), f = (e, t) => {
			let n = L(t);
			return {
				...t,
				x: e.x - n.width / 2,
				y: e.y - n.height / 2
			};
		}, p = (e, t) => ne(f(e, t), i).map((e) => `${e.i},${e.j}`), m = /* @__PURE__ */ new Set([t.token._id, ...u.map((e) => e._id)]), h = wt(), g = (a.tokens ?? []).filter((e) => !m.has(e._id) && (!h || !e.level || e.level === h)), _ = /* @__PURE__ */ new Set([...g.flatMap((e) => p(Pe(a, e), Ge(e))), ...p(t.path.at(-1), t.box)]), v = [...g.map((e) => f(Pe(a, e), Ge(e))), f(t.path.at(-1), t.box)], y = (e, t) => p(e, t).every((e) => !_.has(e)), b = (e, t) => {
			for (let n of p(e, t)) _.add(n);
			v.push(f(e, t));
		};
		return u.forEach((e, t) => {
			let r = Ge(e), s = Pe(a, e), c = Ie(e), u = to(l, t + 1, d), f = (t, i) => {
				let a = Number(e.elevation) || 0, o = n.tactical ? et(s, [...t.slice(0, -1), i], r, c, n, a) : {
					path: [s, i],
					by: null
				};
				return {
					subject: it(e),
					token: e,
					box: r,
					path: o.path,
					want: i,
					mode: c,
					...n.tactical ? tt(o.path, r, c, a) : {
						cost: null,
						distance: null,
						units: "",
						band: null
					},
					by: o.by
				};
			}, p = u ? [u, ...Array.from({ length: Math.max(0, Math.min(u.length - 1, l.length - t - 2)) }, (e, n) => l.slice(0, l.length - t - 2 - n))] : [], m = null, g = null, _ = (e) => !e.by && y(e.path.at(-1), r) ? (m = e, !0) : (e.by && (g ??= e), !1);
			for (let e of p) {
				let t = R(e.at(-1), r, n.snap);
				if (y(t, r) && (_(f(e, t)) || n.tactical && e.length > 1 && _(f([t], t)))) break;
			}
			let x = (e) => {
				let t = ve(a), n = L(r), [o] = ee(e, 1, [r], ae(a, h, t), i, t, v);
				return !!o && !o.crowded && _(f([e, o], {
					x: o.x + n.width / 2,
					y: o.y + n.height / 2
				}));
			};
			if (!m && u && x(u.at(-1)), !m) {
				let e = g;
				if (e && y(e.path.at(-1), r) ? m = e : y(s, r) ? e && (m = {
					...e,
					path: [{
						x: s.x,
						y: s.y
					}]
				}) : x(s) || (m = e ?? (u ? f(u, R(u.at(-1), r, n.snap)) : null)), e && m && !o.lagged.includes(e)) {
					b(m.path.at(-1), r), o.plans.push(m), o.lagged.push({
						...e,
						path: m.path
					});
					return;
				}
			}
			m ? (o.plans.push(m), b(m.path.at(-1), r), m.by && o.lagged.push(m)) : b(s, r);
		}), o;
	}
	async function pt(n, r) {
		let i = e.current;
		if (!i || e.readOnly) return 0;
		let a = Le(r), o = n.flatMap((e) => {
			let t = e === r ? null : Le(e);
			return t && t.locked !== !0 ? [t] : [];
		});
		if (!a || !o.length) return 0;
		let s = oe(i), c = ve(i), l = wt(), u = new Set(o.map((e) => e._id)), d = (i.tokens ?? []).filter((e) => !u.has(e._id) && (!l || !e.level || e.level === l)).map((e) => ({
			...Ge(e),
			x: Number(e.x) - c.x,
			y: Number(e.y) - c.y
		})), f = ee(Pe(i, a), o.length, o.map(Ge), ae(i, l, c), s, c, d), p = o.flatMap((e, t) => f[t].crowded ? [] : [{
			scene: i._id,
			id: e._id,
			token: {
				...e,
				x: Math.round(f[t].x + c.x),
				y: Math.round(f[t].y + c.y)
			}
		}]), m = o.length - p.length;
		if (p.length) try {
			await e.writeTokens(p);
		} catch (e) {
			return t.error(`没移动成：${no(e)}`), 0;
		}
		return m && t.info(`${m} 枚周围没有空位，留在原处`), m;
	}
	let mt = 0, ht = Jt(null), gt = /* @__PURE__ */ new Set(), xt = (e) => {
		for (let t of gt) t(e);
	}, St = (e) => (gt.add(e), () => gt.delete(e)), Ct = /* @__PURE__ */ new WeakMap(), wt = () => e.level?._id ?? null, Tt = (t, n) => ({
		sceneId: e.current._id,
		levelId: wt(),
		at: t,
		elevation: n
	});
	function Dt(e) {
		let t = e.path.at(-1), n = Number(e.token.elevation ?? 0), r = n + (t.up ?? 0);
		return {
			subject: e.subject,
			from: Tt({
				x: e.path[0].x,
				y: e.path[0].y
			}, n),
			to: Tt({
				x: t.x,
				y: t.y
			}, r),
			path: e.path.map((e) => ({
				x: e.x,
				y: e.y
			})),
			cells: e.cost?.cells ?? 0,
			cost: e.cost?.cost ?? 0,
			difficultExtra: e.cost?.extra ?? 0,
			...e.mode ? { mode: e.mode.id } : {},
			...e.by ? { blocked: Ot(e.by) } : {}
		};
	}
	let Ot = (e) => ({
		wallId: e.id,
		kind: e.door ? e.ds === 2 ? "locked-door" : "door" : "wall"
	}), kt = Jt(null), At = () => {
		kt.value = null;
	};
	function jt(e, t, n = []) {
		kt.value = {
			text: e,
			moved: n,
			actions: t.map((e) => ({
				...e,
				run: () => {
					At(), e.run();
				},
				...e.door ? { run: e.run } : {}
			}))
		};
	}
	let Mt = (e, t, n, r) => {
		let i = e.path.at(-1);
		return {
			from: {
				x: i.x,
				y: i.y
			},
			to: {
				x: e.want.x,
				y: e.want.y
			},
			...L(t),
			name: n,
			looks: r
		};
	}, Pt = (e) => e.map((e) => Mt(e, e.box, N.nameOf(e.token), [N.lookOf(e.token)])), It = (e, t) => ({
		label: e.ds === 2 ? "解锁并打开" : "开门",
		door: e.id,
		go: t,
		run: () => void u(e.id, 1)
	});
	function Lt(e) {
		let t = e[0];
		if (!t?.by) return null;
		let n = e.length > 1 ? `${e.length} 枚棋子` : N.nameOf(t.token), r = t.by, i = r.door ? r.ds === 2 ? "前面的门锁着" : "前面的门关着" : p() ? "前方受阻" : "被墙挡住了", a = () => Rt(e.flatMap((e) => nt(e.subject.tokenId, [e.want], {
			tactical: !0,
			snap: !1
		}) ?? []), "move"), o = [{
			label: e.length > 1 ? `${e.length} 枚一起直接过去` : "直接过去",
			ghosts: Pt(e),
			run: () => void V(e.map((e) => ({
				id: e.subject.tokenId,
				at: e.want
			})))
		}];
		for (let [t, n] of e.entries()) n.by?.door && e.findIndex((e) => e.by?.id === n.by.id) === t && o.push(It(n.by, a));
		return {
			text: `${n}：${i}`,
			actions: o
		};
	}
	async function Rt(n, r, i = []) {
		let a = e.current;
		if (!a) return null;
		if (e.readOnly) return t.error("这个窗口只能查看，不能移动棋子"), null;
		At();
		let o = ve(a), s = n.filter((e) => e.path.length > 1 && (!!e.path.at(-1).up || Math.hypot(e.path.at(-1).x - e.path[0].x, e.path.at(-1).y - e.path[0].y) > .5)), c = i.length ? {
			text: `${i.map((e) => N.nameOf(e.token)).join("、")}没跟上`,
			actions: [{
				label: i.length > 1 ? `叫回 ${i.length} 名队员` : "叫过来",
				ghosts: Pt(i),
				run: () => void V(i.map((e) => ({
					id: e.subject.tokenId,
					at: e.want
				})))
			}]
		} : null, l = Lt(n.filter((e) => e.by && !i.some((t) => t.token._id === e.token._id))), u = l && c ? {
			text: `${l.text}；${c.text}`,
			actions: [...l.actions, ...c.actions]
		} : l ?? c, d = () => {
			u && jt(u.text, u.actions, n.map((e) => e.token._id));
		};
		if (!s.length) return d(), null;
		let f = s.map((e) => {
			let t = e.path.at(-1), n = L(e.box);
			return {
				scene: a._id,
				id: e.token._id,
				token: {
					...e.token,
					x: Math.round(t.x - n.width / 2 + o.x),
					y: Math.round(t.y - n.height / 2 + o.y),
					...t.up ? { elevation: Number(e.token.elevation ?? 0) + t.up } : {}
				}
			};
		}), p = {
			id: ++mt,
			intent: r,
			actors: s.map(Dt)
		}, m = e.undoMark();
		an = !0;
		try {
			await e.writeTokens(f);
		} catch (e) {
			return t.error(`没移动成：${no(e)}`), null;
		} finally {
			an = !1, on = sn();
		}
		let h = e.undoMark();
		return h && h !== m && Ct.set(h, p), ht.value = p, xt({
			kind: "move",
			move: p
		}), d(), p;
	}
	function V(e) {
		return Rt(e.flatMap(({ id: e, at: t }) => {
			let n = nt(e, [t], {
				tactical: !1,
				snap: !1
			});
			return n ? [{
				...n,
				path: [n.path[0], n.want]
			}] : [];
		}), "teleport");
	}
	function Bt(e, t) {
		let n = e.flatMap((e) => nt(e.id, e.points, t) ?? []), r = t.tactical ? "move" : "place";
		if (at.value && n.length === 1) {
			let e = ut(Ee(n[0].token).personId);
			if (e?.leader) {
				let e = dt(n[0], t);
				return Rt([...n, ...e.plans], r, e.lagged);
			}
			e && st();
		}
		return Rt(n, r);
	}
	let Vt = {
		width: 1,
		height: 1
	};
	function Ut(e) {
		return N.stateOfTeam(e).folded.flatMap((e) => Fe(e.token).filter((e) => e.id === Me.value?.modes[0]?.id)).sort((e, t) => e.feet - t.feet)[0] ?? null;
	}
	function Wt(t, n, r) {
		let i = N.stateOfTeam(t).marker;
		if (!i?.point || !e.current || !n.length) return null;
		let a = i.point, o = R(n.at(-1), Vt, r.snap), s = Ut(t);
		if (!r.tactical) return {
			from: a,
			path: [a, o],
			want: o,
			mode: s,
			cost: null,
			distance: null,
			units: "",
			band: null,
			by: null
		};
		let c = Gt(), l = et(a, [...n.slice(0, -1), o], Vt, s, r, c);
		return {
			from: a,
			path: l.path,
			want: o,
			mode: s,
			...tt(l.path, Vt, s, c),
			by: l.by,
			...l.pending ? { pending: !0 } : {}
		};
	}
	let Gt = () => a(e.current, wt());
	async function Kt(t, n, r) {
		let i = Wt(t, n, r);
		if (!i) return;
		let a = i.path.at(-1), o = i.by;
		At();
		let s = o ? {
			text: `队伍：${o.door ? o.ds === 2 ? "前面的门锁着" : "前面的门关着" : p() ? "前方受阻" : "被墙挡住了"}`,
			actions: [{
				label: "直接过去",
				ghosts: [Mt(i, Vt, "队伍", N.stateOfTeam(t).folded.slice(0, 1).map((e) => N.lookOf(e.token)))],
				run: () => void Kt(t, [i.want], {
					tactical: !1,
					snap: r.snap
				})
			}, ...o.door ? [It(o, () => Kt(t, [i.want], {
				tactical: !0,
				snap: !1
			}).then(() => ht.value))] : []]
		} : null, c = () => {
			s && jt(s.text, s.actions);
		};
		if (Math.hypot(a.x - i.from.x, a.y - i.from.y) <= .5) {
			c();
			return;
		}
		let l = e.undoMark();
		an = !0;
		try {
			await e.dragTeamToken(t, a);
		} finally {
			an = !1, on = sn();
		}
		let u = e.undoMark();
		if (!u || u === l) return;
		let d = {
			kind: "party-marker",
			who: t,
			memberIds: N.stateOfTeam(t).folded.flatMap((e) => Ee(e.token).personId ?? [])
		}, f = {
			id: ++mt,
			intent: r.tactical ? "move" : "place",
			actors: [{
				subject: d,
				from: Tt(i.from, Gt()),
				to: Tt(a, Gt()),
				path: [...i.path],
				cells: i.cost?.cells ?? 0,
				cost: i.cost?.cost ?? 0,
				difficultExtra: i.cost?.extra ?? 0,
				...i.mode ? { mode: i.mode.id } : {},
				...o ? { blocked: Ot(o) } : {}
			}]
		};
		Ct.set(u, f), ht.value = f, xt({
			kind: "move",
			move: f
		}), c();
	}
	let qt = z(() => e.gridOn?.distance || 5), Yt = (t) => a(e.current, typeof t.level == "string" ? t.level : wt()), Xt = (e) => Number(e.elevation ?? 0) - Yt(e);
	async function Zt(n, r, i = !0) {
		let a = e.current;
		if (!a || e.readOnly) return !1;
		let o = n.flatMap((e) => {
			let t = Le(e);
			return t && t.locked !== !0 ? [t] : [];
		}).flatMap((e) => {
			let t = Math.round(r(e) * 100) / 100;
			return Number.isFinite(t) && t !== Number(e.elevation ?? 0) ? [{
				token: e,
				to: t
			}] : [];
		});
		if (!o.length) return !1;
		let s = e.gridOn, c = o.map(({ token: e, to: t }) => {
			let n = Pe(a, e), r = Number(e.elevation ?? 0), i = Ie(e), o = s ? Ja(0, 0, (t - r) / (s.distance || 5), We.value).cells : 0;
			return {
				subject: it(e),
				from: Tt(n, r),
				to: Tt(n, t),
				path: [n],
				cells: o,
				cost: o * (i?.surcharge ? 2 : 1),
				difficultExtra: 0,
				...i ? { mode: i.id } : {}
			};
		}), l = e.undoMark();
		an = !0;
		try {
			await e.writeTokens(o.map(({ token: e, to: t }) => ({
				scene: a._id,
				id: e._id,
				token: {
					...e,
					elevation: t
				}
			})));
		} catch (e) {
			return t.error(`没改成：${no(e)}`), !1;
		} finally {
			an = !1, on = sn();
		}
		let u = e.drawHistory.past.length, d = l ? Ct.get(l) : void 0;
		i && e.mergeSteps(l, `elevation:${a._id}:${[...n].sort().join()}`);
		let f = {
			id: ++mt,
			intent: Be.value === "tactical" ? "move" : "place",
			actors: c
		}, p = e.undoMark(), m = e.drawHistory.past.length < u, h = (e) => ({
			...e,
			from: d?.actors.find((t) => JSON.stringify(t.subject) === JSON.stringify(e.subject))?.from ?? e.from
		});
		return p && p !== l && Ct.set(p, m ? {
			...f,
			actors: c.map(h)
		} : f), ht.value = f, xt({
			kind: "move",
			move: f
		}), !0;
	}
	let Qt = (e, t) => Zt(e, (e) => Number(e.elevation ?? 0) + t), $t = (e, t) => Zt(e, (e) => Yt(e) + t, !1);
	async function en(n, r) {
		let i = e.current, a = n.flatMap((e) => {
			let t = Le(e);
			return t && t.locked !== !0 ? [t] : [];
		});
		if (!i || !a.length || e.readOnly) return !1;
		let o = e.undoMark(), s = wt();
		an = !0;
		try {
			await e.writeTokens(a.map((e) => ({
				scene: i._id,
				id: e._id,
				token: {
					...e,
					level: r
				}
			})));
		} catch (e) {
			return t.error(`没移动成：${no(e)}`), !1;
		} finally {
			an = !1, on = sn();
		}
		e.openLevel(r);
		let c = a.map((e) => {
			let t = Pe(i, e), n = Number(e.elevation ?? 0), a = {
				sceneId: i._id,
				at: t,
				elevation: n
			};
			return {
				subject: it(e),
				from: {
					...a,
					levelId: typeof e.level == "string" ? e.level : s
				},
				to: {
					...a,
					levelId: r
				},
				path: [t],
				cells: 0,
				cost: 0,
				difficultExtra: 0
			};
		}), l = {
			id: ++mt,
			intent: "teleport",
			actors: c
		}, u = e.undoMark();
		return u && u !== o && Ct.set(u, l), ht.value = l, xt({
			kind: "move",
			move: l
		}), !0;
	}
	async function tn(n, r, i = !0, o) {
		let s = e.current;
		if (!s) return !1;
		if (e.readOnly) return t.error("这个窗口只能查看，不能移动棋子"), !1;
		let c = n.flatMap((e) => {
			let t = N.spot(e.scene, e.id);
			return t && t.token.locked !== !0 ? [{
				from: e.scene,
				token: t.token
			}] : [];
		}), l = c[0];
		if (!l) return t.info(n.length ? "位置锁着，先解开" : "这枚棋子已经不在了"), !1;
		let u = wt(), d = ve(s), f = Pe(e.scenes.find((e) => e._id === l.from), l.token), p = e.wholeMap, m = {
			noteLinks: {
				remove: [],
				add: []
			},
			relLinks: {
				remove: [],
				add: []
			}
		}, h = [], g = [];
		for (let [t, { from: n, token: l }] of c.entries()) {
			let c = e.scenes.find((e) => e._id === n), _ = Pe(c, l), v = o?.[t], y = v ? {
				x: Math.round(v.x + d.x),
				y: Math.round(v.y + d.y)
			} : N.placeAt(s._id, {
				x: r.x + _.x - f.x,
				y: r.y + _.y - f.y
			}, Ge(l), i), b = rt(l.elevation, a(c, l.level), a(s, u)), x = n !== s._id && N.spot(s._id, l._id) ? B() : l._id, S = {
				...l,
				_id: x,
				...y,
				elevation: b,
				...u ? { level: u } : {}
			};
			if (n !== s._id) {
				h.push({
					scene: n,
					id: l._id,
					token: null
				});
				let e = qe(p, zt(n, l._id), zt(s._id, x));
				p = _t(p, e), m.noteLinks.remove.push(...e.noteLinks.remove), m.noteLinks.add.push(...e.noteLinks.add), m.relLinks.remove.push(...e.relLinks.remove), m.relLinks.add.push(...e.relLinks.add);
			}
			h.push({
				scene: s._id,
				id: x,
				token: S
			});
			let C = L(Ge(l)), w = {
				x: y.x - d.x + C.width / 2,
				y: y.y - d.y + C.height / 2
			};
			g.push({
				subject: it(S),
				from: {
					sceneId: n,
					levelId: typeof l.level == "string" ? l.level : null,
					at: _,
					elevation: Number(l.elevation ?? 0)
				},
				to: Tt(w, b),
				path: [w],
				cells: 0,
				cost: 0,
				difficultExtra: 0
			});
		}
		let _ = e.undoMark();
		an = !0;
		let v = c.some((e) => e.from !== s._id);
		try {
			await e.writeTokens(h, v ? m : void 0);
		} catch (e) {
			return t.error(`没移动成：${no(e)}`), !1;
		} finally {
			an = !1, on = sn();
		}
		let y = {
			id: ++mt,
			intent: "teleport",
			actors: g
		}, b = e.undoMark();
		return b && b !== _ && Ct.set(b, y), ht.value = y, xt({
			kind: "move",
			move: y
		}), !0;
	}
	function nn() {
		let t = e.current;
		if (!t) return [];
		let n = wt(), r = (t.tokens ?? []).filter((e) => !n || !e.level || e.level === n).map((e) => ({
			subject: it(e),
			sceneId: t._id,
			levelId: n,
			at: Pe(t, e),
			elevation: Number(e.elevation ?? 0),
			rotation: Number(e.rotation ?? 0)
		})), i = N.teams.flatMap((e) => {
			let r = N.stateOfTeam(e.who);
			return r.markerHere && r.marker?.point && r.folded.length ? [{
				subject: {
					kind: "party-marker",
					who: e.who,
					memberIds: r.folded.flatMap((e) => Ee(e.token).personId ?? [])
				},
				sceneId: t._id,
				levelId: n,
				at: r.marker.point,
				elevation: Gt(),
				rotation: 0
			}] : [];
		});
		return [...r, ...i];
	}
	let rn = () => h().map((e) => {
		let t = A(e);
		return {
			id: e._id,
			c: e.c,
			sight: t.sight,
			light: t.light,
			side: de(e),
			open: t.door > 0 && t.ds === 1
		};
	}), an = !1, on = "", sn = () => JSON.stringify(nn().map((e) => [
		e.subject.kind === "token" ? e.subject.tokenId : e.subject.who,
		e.sceneId,
		e.levelId,
		Math.round(e.at.x),
		Math.round(e.at.y),
		e.elevation
	]));
	return s(() => `${e.current?._id}|${e.level?._id}`, () => {
		At(), on = sn(), xt({ kind: "level" });
	}, { immediate: !0 }), s(() => e.wholeMap, () => {
		if (an || e.stepping) return;
		let t = sn();
		if (t === on) return;
		let n = new Map(JSON.parse(on || "[]").map((e) => [e[0], e]));
		on = t;
		let r = nn().flatMap((e) => {
			let t = e.subject.kind === "token" ? e.subject.tokenId : e.subject.who, r = n.get(t);
			if (r && r[3] === Math.round(e.at.x) && r[4] === Math.round(e.at.y) && r[5] === e.elevation) return [];
			let i = {
				sceneId: e.sceneId,
				levelId: e.levelId,
				at: e.at,
				elevation: e.elevation
			};
			return [{
				subject: e.subject,
				from: r ? {
					...i,
					at: {
						x: Number(r[3]),
						y: Number(r[4])
					},
					elevation: Number(r[5])
				} : i,
				to: i,
				path: [e.at],
				cells: 0,
				cost: 0,
				difficultExtra: 0
			}];
		});
		r.length && (ht.value = {
			id: ++mt,
			intent: "teleport",
			actors: r
		}, xt({
			kind: "move",
			move: ht.value
		}));
	}, { flush: "post" }), s(() => e.drawHistory, (e, t) => {
		let n = t.past.length && e.future.at(-1) === t.past.at(-1) ? t.past.at(-1) : null, r = t.future.length && e.past.at(-1) === t.future.at(-1) ? t.future.at(-1) : null, i = n ?? r;
		i && (on = sn(), xt({
			kind: n ? "undo" : "redo",
			move: Ct.get(i) ?? null
		}));
	}, { flush: "sync" }), {
		terrain: Ae,
		setDoor: u,
		wallById: o,
		walls: h,
		wallsAt: _,
		drawWalls: O,
		previewDoorway: re,
		addDoorway: se,
		previewResize: ce,
		resizeDoor: le,
		moveCorner: fe,
		removeWall: pe,
		setPreset: ye,
		setSense: xe,
		setHeight: j,
		heightOf: Se,
		flipWalls: M,
		setDoors: Ce,
		split: we,
		merge: De,
		removeWalls: Oe,
		copyWalls: ke,
		autoRoute: Je,
		follow: at,
		leading: ut,
		followPlans: dt,
		movesOf: Ne,
		optionsOf: Fe,
		modeOf: Ie,
		sharedOptions: Re,
		setMode: ze,
		style: Be,
		setStyle: P,
		blockers: Ue,
		diagonals: We,
		plan: nt,
		planTeam: Wt,
		teamMode: Ut,
		moveTokens: Bt,
		moveTeam: Kt,
		sendHere: tn,
		heightStep: qt,
		aboveOf: Xt,
		setElevations: Zt,
		rise: Qt,
		setAbove: $t,
		toLevel: en,
		teleport: V,
		commitPlans: Rt,
		spread: pt,
		stuck: kt,
		unstick: At,
		lastMove: ht,
		onNotice: St,
		observers: nn,
		sightWalls: rn
	};
}), io = class {
	constructor(e, t, n) {
		this.decay_ = e, this.minVelocity_ = t, this.delay_ = n, this.points_ = [], this.angle_ = 0, this.initialVelocity_ = 0;
	}
	begin() {
		this.points_.length = 0, this.angle_ = 0, this.initialVelocity_ = 0;
	}
	update(e, t) {
		this.points_.push(e, t, Date.now());
	}
	end() {
		if (this.points_.length < 6) return !1;
		let e = Date.now() - this.delay_, t = this.points_.length - 3;
		if (this.points_[t + 2] < e) return !1;
		let n = t - 3;
		for (; n > 0 && this.points_[n + 2] > e;) n -= 3;
		let r = this.points_[t + 2] - this.points_[n + 2];
		if (r < 1e3 / 60) return !1;
		let i = this.points_[t] - this.points_[n], a = this.points_[t + 1] - this.points_[n + 1];
		return this.angle_ = Math.atan2(a, i), this.initialVelocity_ = Math.sqrt(i * i + a * a) / r, this.initialVelocity_ > this.minVelocity_;
	}
	getDistance() {
		return (this.minVelocity_ - this.initialVelocity_) / this.decay_;
	}
	getAngle() {
		return this.angle_;
	}
}, ao = {
	ADD: "add",
	REMOVE: "remove"
}, oo = { LENGTH: "length" }, so = class extends cn {
	constructor(e, t, n) {
		super(e), this.element = t, this.index = n;
	}
}, co = class extends an {
	constructor(e, t) {
		if (super(), this.on, this.once, this.un, t ||= {}, this.unique_ = !!t.unique, this.array_ = e ?? [], this.unique_) for (let e = 1, t = this.array_.length; e < t; ++e) this.assertUnique_(this.array_[e], e);
		this.updateLength_();
	}
	clear() {
		for (; this.getLength() > 0;) this.pop();
	}
	extend(e) {
		for (let t = 0, n = e.length; t < n; ++t) this.push(e[t]);
		return this;
	}
	forEach(e) {
		let t = this.array_;
		for (let n = 0, r = t.length; n < r; ++n) e(t[n], n, t);
	}
	getArray() {
		return this.array_;
	}
	item(e) {
		return this.array_[e];
	}
	getLength() {
		return this.get(oo.LENGTH);
	}
	insertAt(e, t) {
		if (e < 0 || e > this.getLength()) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t), this.array_.splice(e, 0, t), this.updateLength_(), this.dispatchEvent(new so(ao.ADD, t, e));
	}
	pop() {
		return this.removeAt(this.getLength() - 1);
	}
	push(e) {
		let t = this.getLength();
		return this.insertAt(t, e), this.getLength();
	}
	remove(e) {
		let t = this.array_;
		for (let n = 0, r = t.length; n < r; ++n) if (t[n] === e) return this.removeAt(n);
	}
	removeAt(e) {
		if (e < 0 || e >= this.getLength()) return;
		let t = this.array_[e];
		return this.array_.splice(e, 1), this.updateLength_(), this.dispatchEvent(new so(ao.REMOVE, t, e)), t;
	}
	setAt(e, t) {
		if (e >= this.getLength()) {
			this.insertAt(e, t);
			return;
		}
		if (e < 0) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t, e);
		let n = this.array_[e];
		this.array_[e] = t, this.dispatchEvent(new so(ao.REMOVE, n, e)), this.dispatchEvent(new so(ao.ADD, t, e));
	}
	updateLength_() {
		this.set(oo.LENGTH, this.array_.length);
	}
	assertUnique_(e, t) {
		let n = this.array_;
		for (let r = 0, i = n.length; r < i; ++r) if (n[r] === e && r !== t) throw Error("Duplicate item added to a unique collection");
	}
}, lo = class extends cn {
	constructor(e, t, n) {
		super(e), this.map = t, this.frameState = n === void 0 ? null : n;
	}
}, uo = class extends lo {
	constructor(e, t, n, r, i, a) {
		super(e, t, i), this.originalEvent = n, this.pixel_ = null, this.coordinate_ = null, this.dragging = r !== void 0 && r, this.activePointers = a, this.ctrlKey = !1;
	}
	get pixel() {
		return this.pixel_ ||= this.map.getEventPixel(this.originalEvent), this.pixel_;
	}
	set pixel(e) {
		this.pixel_ = e;
	}
	get coordinate() {
		return this.coordinate_ ||= this.map.getCoordinateFromPixel(this.pixel), this.coordinate_;
	}
	set coordinate(e) {
		this.coordinate_ = e;
	}
	preventDefault() {
		super.preventDefault(), "preventDefault" in this.originalEvent && this.originalEvent.preventDefault();
	}
	stopPropagation() {
		super.stopPropagation(), "stopPropagation" in this.originalEvent && this.originalEvent.stopPropagation();
	}
}, fo = {
	SINGLECLICK: "singleclick",
	CLICK: W.CLICK,
	DBLCLICK: W.DBLCLICK,
	POINTERDRAG: "pointerdrag",
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, po = {
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, mo = class extends En {
	constructor(e, t) {
		super(e), this.map_ = e, this.clickTimeoutId_, this.emulateClicks_ = !1, this.dragging_ = !1, this.dragListenerKeys_ = [], this.moveTolerance_ = t === void 0 ? 1 : t, this.down_ = null;
		let n = this.map_.getViewport();
		if (!n) throw Error("Map viewport is required");
		this.activePointers_ = [], this.trackedTouches_ = {}, this.element_ = n, this.pointerdownListenerKey_ = H(n, po.POINTERDOWN, this.handlePointerDown_, this), this.originalPointerMoveEvent_, this.relayedListenerKey_ = H(n, po.POINTERMOVE, this.relayMoveEvent_, this), this.boundHandleTouchMove_ = this.handleTouchMove_.bind(this), this.element_.addEventListener(W.TOUCHMOVE, this.boundHandleTouchMove_, G ? { passive: !1 } : !1);
	}
	emulateClick_(e) {
		let t = new uo(fo.CLICK, this.map_, e);
		this.dispatchEvent(t), this.clickTimeoutId_ === void 0 ? this.clickTimeoutId_ = setTimeout(() => {
			this.clickTimeoutId_ = void 0;
			let t = new uo(fo.SINGLECLICK, this.map_, e);
			this.dispatchEvent(t);
		}, 250) : (clearTimeout(this.clickTimeoutId_), this.clickTimeoutId_ = void 0, t = new uo(fo.DBLCLICK, this.map_, e), this.dispatchEvent(t));
	}
	updateActivePointers_(e) {
		let t = e, n = t.pointerId;
		if (t.type == fo.POINTERUP || t.type == fo.POINTERCANCEL) {
			delete this.trackedTouches_[n];
			for (let e in this.trackedTouches_) if (this.trackedTouches_[e].target !== t.target) {
				delete this.trackedTouches_[e];
				break;
			}
		} else (t.type == fo.POINTERDOWN || t.type == fo.POINTERMOVE) && (this.trackedTouches_[n] = t);
		this.activePointers_ = Object.values(this.trackedTouches_);
	}
	handlePointerUp_(e) {
		this.updateActivePointers_(e);
		let t = new uo(fo.POINTERUP, this.map_, e, void 0, void 0, this.activePointers_);
		this.dispatchEvent(t), this.emulateClicks_ && !t.defaultPrevented && !this.dragging_ && this.isMouseActionButton_(e) && this.down_ && this.emulateClick_(this.down_), this.activePointers_.length === 0 && (this.dragListenerKeys_.forEach(On), this.dragListenerKeys_.length = 0, this.dragging_ = !1, this.down_ = null);
	}
	isMouseActionButton_(e) {
		return e.button === 0;
	}
	handlePointerDown_(e) {
		this.emulateClicks_ = this.activePointers_.length === 0, this.updateActivePointers_(e);
		let t = new uo(fo.POINTERDOWN, this.map_, e, void 0, void 0, this.activePointers_);
		if (this.dispatchEvent(t), this.down_ = new PointerEvent(e.type, e), Object.defineProperty(this.down_, "target", {
			writable: !1,
			value: e.target
		}), this.dragListenerKeys_.length === 0) {
			let e = this.map_.getOwnerDocument(), t = this.element_;
			if (!t) return;
			if (this.dragListenerKeys_.push(H(e, fo.POINTERMOVE, this.handlePointerMove_, this), H(e, fo.POINTERUP, this.handlePointerUp_, this), H(t, fo.POINTERCANCEL, this.handlePointerUp_, this)), t.getRootNode && t.getRootNode() !== e) {
				let e = t.getRootNode();
				this.dragListenerKeys_.push(H(e, fo.POINTERUP, this.handlePointerUp_, this));
			}
		}
	}
	handlePointerMove_(e) {
		if (this.isMoving_(e)) {
			this.updateActivePointers_(e), this.dragging_ = !0;
			let t = new uo(fo.POINTERDRAG, this.map_, e, this.dragging_, void 0, this.activePointers_);
			this.dispatchEvent(t);
		}
	}
	relayMoveEvent_(e) {
		this.originalPointerMoveEvent_ = e;
		let t = !!(this.down_ && this.isMoving_(e));
		this.dispatchEvent(new uo(fo.POINTERMOVE, this.map_, e, t));
	}
	handleTouchMove_(e) {
		let t = this.originalPointerMoveEvent_;
		t && !t.defaultPrevented || typeof e.cancelable == "boolean" && e.cancelable !== !0 || e.preventDefault();
	}
	isMoving_(e) {
		let t = this.down_;
		return this.dragging_ || t !== null && (Math.abs(e.clientX - t.clientX) > this.moveTolerance_ || Math.abs(e.clientY - t.clientY) > this.moveTolerance_);
	}
	disposeInternal() {
		let e = this.element_;
		this.relayedListenerKey_ &&= (On(this.relayedListenerKey_), void 0), e && e.removeEventListener(W.TOUCHMOVE, this.boundHandleTouchMove_), this.pointerdownListenerKey_ &&= (On(this.pointerdownListenerKey_), void 0), this.dragListenerKeys_.forEach(On), this.dragListenerKeys_.length = 0, this.element_ = void 0, super.disposeInternal();
	}
}, ho = {
	POSTRENDER: "postrender",
	MOVESTART: "movestart",
	MOVEEND: "moveend",
	LOADSTART: "loadstart",
	LOADEND: "loadend"
}, go = {
	LAYERGROUP: "layergroup",
	SIZE: "size",
	TARGET: "target",
	VIEW: "view"
}, _o = Infinity, vo = class {
	constructor(e, t) {
		this.priorityFunction_ = e, this.keyFunction_ = t, this.elements_ = [], this.priorities_ = [], this.queuedElements_ = {};
	}
	clear() {
		this.elements_.length = 0, this.priorities_.length = 0, An(this.queuedElements_);
	}
	dequeue() {
		let e = this.elements_, t = this.priorities_, n = e[0];
		e.length == 1 ? (e.length = 0, t.length = 0) : (e[0] = e.pop(), t[0] = t.pop(), this.siftUp_(0));
		let r = this.keyFunction_(n);
		return delete this.queuedElements_[r], n;
	}
	enqueue(e) {
		Bn(!(this.keyFunction_(e) in this.queuedElements_), "Tried to enqueue an `element` that was already added to the queue");
		let t = this.priorityFunction_(e);
		return t != Infinity && (this.elements_.push(e), this.priorities_.push(t), this.queuedElements_[this.keyFunction_(e)] = !0, this.siftDown_(0, this.elements_.length - 1), !0);
	}
	getCount() {
		return this.elements_.length;
	}
	getLeftChildIndex_(e) {
		return e * 2 + 1;
	}
	getRightChildIndex_(e) {
		return e * 2 + 2;
	}
	getParentIndex_(e) {
		return e - 1 >> 1;
	}
	heapify_() {
		let e;
		for (e = (this.elements_.length >> 1) - 1; e >= 0; e--) this.siftUp_(e);
	}
	isEmpty() {
		return this.elements_.length === 0;
	}
	isKeyQueued(e) {
		return e in this.queuedElements_;
	}
	isQueued(e) {
		return this.isKeyQueued(this.keyFunction_(e));
	}
	siftUp_(e) {
		let t = this.elements_, n = this.priorities_, r = t.length, i = t[e], a = n[e], o = e;
		for (; e < r >> 1;) {
			let i = this.getLeftChildIndex_(e), a = this.getRightChildIndex_(e), o = a < r && n[a] < n[i] ? a : i;
			t[e] = t[o], n[e] = n[o], e = o;
		}
		t[e] = i, n[e] = a, this.siftDown_(o, e);
	}
	siftDown_(e, t) {
		let n = this.elements_, r = this.priorities_, i = n[t], a = r[t];
		for (; t > e;) {
			let e = this.getParentIndex_(t);
			if (r[e] > a) n[t] = n[e], r[t] = r[e], t = e;
			else break;
		}
		n[t] = i, r[t] = a;
	}
	reprioritize() {
		let e = this.priorityFunction_, t = this.elements_, n = this.priorities_, r = 0, i = t.length, a, o, s;
		for (o = 0; o < i; ++o) a = t[o], s = e(a), s == Infinity ? delete this.queuedElements_[this.keyFunction_(a)] : (n[r] = s, t[r++] = a);
		t.length = r, n.length = r, this.heapify_();
	}
}, yo = class extends vo {
	constructor(e, t) {
		super((t) => e.apply(null, t), (e) => e[0].getKey()), this.boundHandleTileChange_ = this.handleTileChange.bind(this), this.tileChangeCallback_ = t, this.tilesLoading_ = 0, this.tilesLoadingKeys_ = {};
	}
	enqueue(e) {
		let t = super.enqueue(e);
		return t && e[0].addEventListener(W.CHANGE, this.boundHandleTileChange_), t;
	}
	getTilesLoading() {
		return this.tilesLoading_;
	}
	handleTileChange(e) {
		let t = e.target, n = t.getState();
		if (n === Nn.LOADED || n === Nn.ERROR || n === Nn.EMPTY) {
			n !== Nn.ERROR && t.removeEventListener(W.CHANGE, this.boundHandleTileChange_);
			let e = t.getKey();
			e in this.tilesLoadingKeys_ && (delete this.tilesLoadingKeys_[e], --this.tilesLoading_), this.tileChangeCallback_();
		}
	}
	loadMoreTiles(e, t) {
		let n = 0;
		for (; this.tilesLoading_ < e && n < t && this.getCount() > 0;) {
			let e = this.dequeue()[0], t = e.getKey();
			e.getState() === Nn.IDLE && !(t in this.tilesLoadingKeys_) && (this.tilesLoadingKeys_[t] = !0, ++this.tilesLoading_, ++n, e.load());
		}
	}
};
function bo(e, t, n, r, i) {
	if (!e || !(n in e.wantedTiles) || !e.wantedTiles[n][t.getKey()]) return _o;
	let a = e.viewState.center, o = r[0] - a[0], s = r[1] - a[1];
	return 65536 * Math.log(i) + Math.sqrt(o * o + s * s) / i;
}
// node_modules/ol/ViewHint.js
var xo = {
	ANIMATING: 0,
	INTERACTING: 1
}, So = {
	CENTER: "center",
	RESOLUTION: "resolution",
	ROTATION: "rotation"
};
// node_modules/ol/centerconstraint.js
function Co(e, t, n) {
	return (function(r, i, a, o, s) {
		if (!r) return;
		if (!i && !t) return r;
		let c = t ? 0 : a[0] * (i ?? 0), l = t ? 0 : a[1] * (i ?? 0), u = s ? s[0] : 0, d = s ? s[1] : 0, f = e[0] + c / 2 + u, p = e[2] - c / 2 + u, m = e[1] + l / 2 + d, h = e[3] - l / 2 + d;
		f > p && (f = (p + f) / 2, p = f), m > h && (m = (h + m) / 2, h = m);
		let g = ar(r[0], f, p), _ = ar(r[1], m, h);
		if (o && n && i) {
			let e = 30 * i;
			g += -e * Math.log(1 + Math.max(0, f - r[0]) / e) + e * Math.log(1 + Math.max(0, r[0] - p) / e), _ += -e * Math.log(1 + Math.max(0, m - r[1]) / e) + e * Math.log(1 + Math.max(0, r[1] - h) / e);
		}
		return [g, _];
	});
}
function wo(e) {
	return e;
}
// node_modules/ol/geom/flat/transform.js
function To(e, t, n, r, i, a, o) {
	a ||= [], o ||= 2;
	let s = 0;
	for (let c = t; c < n; c += r) {
		let t = e[c], n = e[c + 1];
		a[s++] = i[0] * t + i[2] * n + i[4], a[s++] = i[1] * t + i[3] * n + i[5];
		for (let t = 2; t < o; t++) a[s++] = e[c + t];
	}
	return a && a.length != s && (a.length = s), a;
}
function Eo(e, t, n, r, i, a, o) {
	o ||= [];
	let s = Math.cos(i), c = Math.sin(i), l = a[0], u = a[1], d = 0;
	for (let i = t; i < n; i += r) {
		let t = e[i] - l, n = e[i + 1] - u;
		o[d++] = l + t * s - n * c, o[d++] = u + t * c + n * s;
		for (let t = i + 2; t < i + r; ++t) o[d++] = e[t];
	}
	return o && o.length != d && (o.length = d), o;
}
function Do(e, t, n, r, i, a, o, s) {
	s ||= [];
	let c = o[0], l = o[1], u = 0;
	for (let o = t; o < n; o += r) {
		let t = e[o] - c, n = e[o + 1] - l;
		s[u++] = c + i * t, s[u++] = l + a * n;
		for (let t = o + 2; t < o + r; ++t) s[u++] = e[t];
	}
	return s && s.length != u && (s.length = u), s;
}
function Oo(e, t, n, r, i, a, o) {
	o ||= [];
	let s = 0;
	for (let c = t; c < n; c += r) {
		o[s++] = e[c] + i, o[s++] = e[c + 1] + a;
		for (let t = c + 2; t < c + r; ++t) o[s++] = e[t];
	}
	return o && o.length != s && (o.length = s), o;
}
// node_modules/ol/geom/Geometry.js
var ko = Tn(), Ao = [NaN, NaN], jo = class extends an {
	constructor() {
		super(), this.extent_ = Pr(), this.extentRevision_ = -1, this.simplifiedGeometryMaxMinSquaredTolerance = 0, this.simplifiedGeometryRevision = 0, this.simplifyTransformedInternal = tn((e, t, n) => {
			if (!n) return this.getSimplifiedGeometry(t);
			let r = this.clone();
			return r.applyTransform(n), r.getSimplifiedGeometry(t);
		});
	}
	simplifyTransformed(e, t) {
		return this.simplifyTransformedInternal(this.getRevision(), e, t);
	}
	clone() {
		return K();
	}
	closestPointXY(e, t, n, r) {
		return K();
	}
	containsXY(e, t) {
		return this.closestPointXY(e, t, Ao, Number.MIN_VALUE) === 0;
	}
	getClosestPoint(e, t) {
		return t ||= [NaN, NaN], this.closestPointXY(e[0], e[1], t, Infinity), t;
	}
	intersectsCoordinate(e) {
		return this.containsXY(e[0], e[1]);
	}
	computeExtent(e) {
		return K();
	}
	getExtent(e) {
		if (this.extentRevision_ != this.getRevision()) {
			let e = this.computeExtent(this.extent_);
			(isNaN(e[0]) || isNaN(e[1])) && Or(e), this.extentRevision_ = this.getRevision();
		}
		return Sr(this.extent_, e);
	}
	rotate(e, t) {
		K();
	}
	scale(e, t, n) {
		K();
	}
	simplify(e) {
		return this.getSimplifiedGeometry(e * e);
	}
	getSimplifiedGeometry(e) {
		return K();
	}
	getType() {
		return K();
	}
	applyTransform(e) {
		K();
	}
	intersectsExtent(e) {
		return K();
	}
	translate(e, t) {
		K();
	}
	transform(e, t) {
		let n = _n(e);
		if (!n) return this;
		let r = n.getUnits() == "tile-pixels" ? function(e, r, i) {
			let a = n.getExtent(), o = n.getWorldExtent(), s = vr(o) / vr(a);
			fr(ko, o[0], o[3], s, -s, 0, 0, 0);
			let c = To(e, 0, e.length, i, ko, r), l = gr(n, t);
			return l ? l(c, c, i) : c;
		} : gr(n, t);
		return r && this.applyTransform(r), this;
	}
}, Mo = class extends jo {
	constructor() {
		super(), this.layout = "XY", this.stride = 2, this.flatCoordinates;
	}
	computeExtent(e) {
		return jr(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	getCoordinates() {
		return K();
	}
	getFirstCoordinate() {
		return this.flatCoordinates.slice(0, this.stride);
	}
	getFlatCoordinates() {
		return this.flatCoordinates;
	}
	getLastCoordinate() {
		return this.flatCoordinates.slice(this.flatCoordinates.length - this.stride);
	}
	getLayout() {
		return this.layout;
	}
	getSimplifiedGeometry(e) {
		if (this.simplifiedGeometryRevision !== this.getRevision() && (this.simplifiedGeometryMaxMinSquaredTolerance = 0, this.simplifiedGeometryRevision = this.getRevision()), e < 0 || this.simplifiedGeometryMaxMinSquaredTolerance !== 0 && e <= this.simplifiedGeometryMaxMinSquaredTolerance) return this;
		let t = this.getSimplifiedGeometryInternal(e);
		return t.getFlatCoordinates().length < this.flatCoordinates.length ? t : (this.simplifiedGeometryMaxMinSquaredTolerance = e, this);
	}
	getSimplifiedGeometryInternal(e) {
		return this;
	}
	getStride() {
		return this.stride;
	}
	setFlatCoordinates(e, t) {
		this.stride = Po(e), this.layout = e, this.flatCoordinates = t;
	}
	setCoordinates(e, t) {
		K();
	}
	setLayout(e, t, n) {
		let r;
		if (e) r = Po(e);
		else {
			for (let e = 0; e < n; ++e) {
				if (t.length === 0) {
					this.layout = "XY", this.stride = 2;
					return;
				}
				t = t[0];
			}
			r = t.length, e = No(r);
		}
		this.layout = e, this.stride = r;
	}
	applyTransform(e) {
		this.flatCoordinates && (e(this.flatCoordinates, this.flatCoordinates, this.layout.startsWith("XYZ") ? 3 : 2, this.stride), this.changed());
	}
	rotate(e, t) {
		let n = this.getFlatCoordinates();
		if (n) {
			let r = this.getStride();
			Eo(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
	scale(e, t, n) {
		t === void 0 && (t = e), n ||= _r(this.getExtent());
		let r = this.getFlatCoordinates();
		if (r) {
			let i = this.getStride();
			Do(r, 0, r.length, i, e, t, n, r), this.changed();
		}
	}
	translate(e, t) {
		let n = this.getFlatCoordinates();
		if (n) {
			let r = this.getStride();
			Oo(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
};
function No(e) {
	let t;
	return e == 2 ? t = "XY" : e == 3 ? t = "XYZ" : e == 4 && (t = "XYZM"), t;
}
function Po(e) {
	let t;
	return e == "XY" ? t = 2 : e == "XYZ" || e == "XYM" ? t = 3 : e == "XYZM" && (t = 4), t;
}
function Fo(e, t, n) {
	let r = e.getFlatCoordinates();
	if (!r) return null;
	let i = e.getStride();
	return To(r, 0, r.length, i, t, n);
}
// node_modules/ol/geom/flat/area.js
function Io(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1], s = 0, c = 0;
	for (; t < n; t += r) {
		let n = e[t] - a, r = e[t + 1] - o;
		i += c * n - s * r, s = n, c = r;
	}
	return i / 2;
}
function Lo(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += Io(e, t, o, r), t = o;
	}
	return i;
}
function Ro(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += Lo(e, t, o, r), t = o[o.length - 1];
	}
	return i;
}
// node_modules/ol/geom/flat/closest.js
function zo(e, t, n, r, i, a, o) {
	let s = e[t], c = e[t + 1], l = e[n] - s, u = e[n + 1] - c, d;
	if (l === 0 && u === 0) d = t;
	else {
		let f = ((i - s) * l + (a - c) * u) / (l * l + u * u);
		if (f > 1) d = n;
		else if (f > 0) {
			for (let i = 0; i < r; ++i) o[i] = Jn(e[t + i], e[n + i], f);
			o.length = r;
			return;
		} else d = t;
	}
	for (let t = 0; t < r; ++t) o[t] = e[d + t];
	o.length = r;
}
function Bo(e, t, n, r, i) {
	let a = e[t], o = e[t + 1];
	for (t += r; t < n; t += r) {
		let n = e[t], r = e[t + 1], s = Rn(a, o, n, r);
		s > i && (i = s), a = n, o = r;
	}
	return i;
}
function Vo(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = Bo(e, t, o, r, i), t = o;
	}
	return i;
}
function Ho(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = Vo(e, t, o, r, i), t = o[o.length - 1];
	}
	return i;
}
function Uo(e, t, n, r, i, a, o, s, c, l, u) {
	if (t == n) return l;
	let d, f;
	if (i === 0) {
		if (f = Rn(o, s, e[t], e[t + 1]), f < l) {
			for (d = 0; d < r; ++d) c[d] = e[t + d];
			return c.length = r, f;
		}
		return l;
	}
	u ||= [NaN, NaN];
	let p = t + r;
	for (; p < n;) if (zo(e, p - r, p, r, o, s, u), f = Rn(o, s, u[0], u[1]), f < l) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r, p += r;
	} else p += r * Math.max((Math.sqrt(f) - Math.sqrt(l)) / i | 0, 1);
	if (a && (zo(e, n - r, t, r, o, s, u), f = Rn(o, s, u[0], u[1]), f < l)) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r;
	}
	return l;
}
function Wo(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = Uo(e, t, f, r, i, a, o, s, c, l, u), t = f;
	}
	return l;
}
function Go(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = Wo(e, t, f, r, i, a, o, s, c, l, u), t = f[f.length - 1];
	}
	return l;
}
// node_modules/ol/geom/flat/deflate.js
function Ko(e, t, n, r) {
	for (let i = 0; i < r; ++i) e[t++] = n[i];
	return t;
}
function qo(e, t, n, r) {
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (let n = 0; n < r; ++n) e[t++] = a[n];
	}
	return t;
}
function Jo(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = qo(e, t, n[o], r);
		i[a++] = s, t = s;
	}
	return i.length = a, i;
}
function Yo(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = Jo(e, t, n[o], r, i[a]);
		s.length === 0 && (s[0] = t), i[a++] = s, t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/inflate.js
function Xo(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = t; o < n; o += r) i[a++] = e.slice(o, o + r);
	return i.length = a, i;
}
function Zo(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = Xo(e, t, s, r, i[a]), t = s;
	}
	return i.length = a, i;
}
function Qo(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = s.length === 1 && s[0] === t ? [] : Zo(e, t, s, r, i[a]), t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/simplify.js
function $o(e, t, n, r, i, a, o) {
	let s = (n - t) / r;
	if (s < 3) {
		for (; t < n; t += r) a[o++] = e[t], a[o++] = e[t + 1];
		return o;
	}
	let c = Array(s);
	c[0] = 1, c[s - 1] = 1;
	let l = [t, n - r], u = 0;
	for (; l.length > 0;) {
		let n = l.pop(), a = l.pop(), o = 0, s = e[a], d = e[a + 1], f = e[n], p = e[n + 1];
		for (let t = a + r; t < n; t += r) {
			let n = e[t], r = e[t + 1], i = er(n, r, s, d, f, p);
			i > o && (u = t, o = i);
		}
		o > i && (c[(u - t) / r] = 1, a + r < u && l.push(a, u), u + r < n && l.push(u, n));
	}
	for (let n = 0; n < s; ++n) c[n] && (a[o++] = e[t + n * r], a[o++] = e[t + n * r + 1]);
	return o;
}
function es(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = $o(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function ts(e, t) {
	return t * Math.round(e / t);
}
function ns(e, t, n, r, i, a, o) {
	if (t == n) return o;
	let s = ts(e[t], i), c = ts(e[t + 1], i);
	t += r, a[o++] = s, a[o++] = c;
	let l, u;
	do
		if (l = ts(e[t], i), u = ts(e[t + 1], i), t += r, t == n) return a[o++] = l, a[o++] = u, o;
	while (l == s && u == c);
	for (; t < n;) {
		let n = ts(e[t], i), d = ts(e[t + 1], i);
		if (t += r, n == l && d == u) continue;
		let f = l - s, p = u - c, m = n - s, h = d - c;
		f * h == p * m && (f < 0 && m < f || f == m || f > 0 && m > f) && (p < 0 && h < p || p == h || p > 0 && h > p) ? (l = n, u = d) : (a[o++] = l, a[o++] = u, s = l, c = u, l = n, u = d);
	}
	return a[o++] = l, a[o++] = u, o;
}
function rs(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = ns(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function is(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c], u = [];
		o = rs(e, t, l, r, i, a, o, u), s.push(u), t = l[l.length - 1];
	}
	return o;
}
// node_modules/ol/geom/LinearRing.js
var as = class e extends Mo {
	constructor(e, t) {
		super(), this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, t !== void 0 && !Array.isArray(e[0]) ? this.setFlatCoordinates(t, e) : this.setCoordinates(e, t);
	}
	clone() {
		return new e(this.flatCoordinates.slice(), this.layout);
	}
	closestPointXY(e, t, n, r) {
		return r < Er(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(Bo(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), Uo(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	getArea() {
		return Io(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getCoordinates() {
		return Xo(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getSimplifiedGeometryInternal(t) {
		let n = [];
		return n.length = $o(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, t, n, 0), new e(n, "XY");
	}
	getType() {
		return "LinearRing";
	}
	intersectsExtent(e) {
		return zn(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 1), this.flatCoordinates ||= [], this.flatCoordinates.length = qo(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
}, os = class e extends Mo {
	constructor(e, t) {
		super(), this.setCoordinates(e, t);
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout);
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		let i = this.flatCoordinates, a = Rn(e, t, i[0], i[1]);
		if (a < r) {
			let e = this.stride;
			for (let t = 0; t < e; ++t) n[t] = i[t];
			return n.length = e, a;
		}
		return r;
	}
	getCoordinates() {
		return this.flatCoordinates.slice();
	}
	computeExtent(e) {
		return Mr(this.flatCoordinates, e);
	}
	getType() {
		return "Point";
	}
	intersectsExtent(e) {
		return Dr(e, this.flatCoordinates[0], this.flatCoordinates[1]);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 0), this.flatCoordinates ||= [], this.flatCoordinates.length = Ko(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
};
// node_modules/ol/geom/flat/interiorpoint.js
function ss(e, t, n, r, i, a, o) {
	let s, c, l, u, d, f, p, m = i[a + 1], h = [];
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (u = e[a - r], f = e[a - r + 1], s = t; s < a; s += r) d = e[s], p = e[s + 1], (m <= f && p <= m || f <= m && m <= p) && (l = (m - f) / (p - f) * (d - u) + u, h.push(l)), u = d, f = p;
	}
	let g = NaN, _ = -Infinity;
	for (h.sort(vn), u = h[0], s = 1, c = h.length; s < c; ++s) {
		d = h[s];
		let i = Math.abs(d - u);
		i > _ && (l = (u + d) / 2, pr(e, t, n, r, l, m) && (g = l, _ = i)), u = d;
	}
	return isNaN(g) && (g = i[a]), o ? (o.push(g, m, _), o) : [
		g,
		m,
		_
	];
}
function cs(e, t, n, r, i) {
	let a = [];
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		a = ss(e, t, s, r, i, 2 * o, a), t = s[s.length - 1];
	}
	return a;
}
// node_modules/ol/geom/flat/reverse.js
function ls(e, t, n, r) {
	for (; t < n - r;) {
		for (let i = 0; i < r; ++i) {
			let a = e[t + i];
			e[t + i] = e[n - r + i], e[n - r + i] = a;
		}
		t += r, n -= r;
	}
}
// node_modules/ol/geom/flat/orient.js
function us(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1];
	for (; t < n; t += r) {
		let n = e[t], r = e[t + 1];
		i += (n - a) * (r + o), a = n, o = r;
	}
	return i === 0 ? void 0 : i > 0;
}
function ds(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = us(e, t, o, r);
		if (a === 0) {
			if (i && s || !i && !s) return !1;
		} else if (i && !s || !i && s) return !1;
		t = o;
	}
	return !0;
}
function fs(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		if (!ds(e, t, o, r, i)) return !1;
		o.length && (t = o[o.length - 1]);
	}
	return !0;
}
function ps(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = us(e, t, o, r);
		(a === 0 ? i && s || !i && !s : i && !s || !i && s) && ls(e, t, o, r), t = o;
	}
	return t;
}
function ms(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) t = ps(e, t, n[a], r, i);
	return t;
}
function hs(e, t) {
	let n = [], r = 0, i = 0, a;
	for (let o = 0, s = t.length; o < s; ++o) {
		let s = t[o], c = us(e, r, s, 2);
		if (a === void 0 && (a = c), c === a) n.push(t.slice(i, o + 1));
		else {
			if (n.length === 0) continue;
			n[n.length - 1].push(t[i]);
		}
		i = o + 1, r = s;
	}
	return n;
}
// node_modules/ol/geom/Polygon.js
var gs = class e extends Mo {
	constructor(e, t, n) {
		super(), this.ends_ = [], this.flatInteriorPointRevision_ = -1, this.flatInteriorPoint_ = null, this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, this.orientedRevision_ = -1, this.orientedFlatCoordinates_ = null, t !== void 0 && n ? (this.setFlatCoordinates(t, e), this.ends_ = n) : this.setCoordinates(e, t);
	}
	appendLinearRing(e) {
		this.flatCoordinates ? mn(this.flatCoordinates, e.getFlatCoordinates()) : this.flatCoordinates = e.getFlatCoordinates().slice(), this.ends_.push(this.flatCoordinates.length), this.changed();
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout, this.ends_.slice());
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		return r < Er(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(Vo(this.flatCoordinates, 0, this.ends_, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), Wo(this.flatCoordinates, 0, this.ends_, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	containsXY(e, t) {
		return pr(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, t);
	}
	getArea() {
		return Lo(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride);
	}
	getCoordinates(e) {
		let t;
		return e === void 0 ? t = this.flatCoordinates : (t = this.getOrientedFlatCoordinates().slice(), ps(t, 0, this.ends_, this.stride, e)), Zo(t, 0, this.ends_, this.stride);
	}
	getEnds() {
		return this.ends_;
	}
	getFlatInteriorPoint() {
		if (this.flatInteriorPointRevision_ != this.getRevision()) {
			let e = _r(this.getExtent());
			this.flatInteriorPoint_ = ss(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, 0), this.flatInteriorPointRevision_ = this.getRevision();
		}
		return this.flatInteriorPoint_;
	}
	getInteriorPoint() {
		return new os(this.getFlatInteriorPoint(), "XYM");
	}
	getLinearRingCount() {
		return this.ends_.length;
	}
	getLinearRing(e) {
		return e < 0 || this.ends_.length <= e ? null : new as(this.flatCoordinates.slice(e === 0 ? 0 : this.ends_[e - 1], this.ends_[e]), this.layout);
	}
	getLinearRings() {
		let e = this.layout, t = this.flatCoordinates, n = this.ends_, r = [], i = 0;
		for (let a = 0, o = n.length; a < o; ++a) {
			let o = n[a], s = new as(t.slice(i, o), e);
			r.push(s), i = o;
		}
		return r;
	}
	getOrientedFlatCoordinates() {
		if (this.orientedRevision_ != this.getRevision()) {
			let e = this.flatCoordinates;
			ds(e, 0, this.ends_, this.stride) ? this.orientedFlatCoordinates_ = e : (this.orientedFlatCoordinates_ = e.slice(), this.orientedFlatCoordinates_.length = ps(this.orientedFlatCoordinates_, 0, this.ends_, this.stride)), this.orientedRevision_ = this.getRevision();
		}
		return this.orientedFlatCoordinates_;
	}
	getSimplifiedGeometryInternal(t) {
		let n = [], r = [];
		return n.length = rs(this.flatCoordinates, 0, this.ends_, this.stride, Math.sqrt(t), n, 0, r), new e(n, "XY", r);
	}
	getType() {
		return "Polygon";
	}
	intersectsExtent(e) {
		return ur(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 2), this.flatCoordinates ||= [];
		let n = Jo(this.flatCoordinates, 0, e, this.stride, this.ends_);
		this.flatCoordinates.length = n.length === 0 ? 0 : n[n.length - 1], this.changed();
	}
};
function _s(e) {
	if (br(e)) throw Error("Cannot create polygon from empty extent");
	let t = e[0], n = e[1], r = e[2], i = e[3], a = [
		t,
		n,
		t,
		i,
		r,
		i,
		r,
		n,
		t,
		n
	];
	return new gs(a, "XY", [a.length]);
}
// node_modules/ol/resolutionconstraint.js
function vs(e, t, n, r) {
	let i = Cr(t) / n[0], a = vr(t) / n[1];
	return r ? Math.min(e, Math.max(i, a)) : Math.min(e, Math.min(i, a));
}
function ys(e, t, n) {
	let r = Math.min(e, t);
	return r *= Math.log(1 + 50 * Math.max(0, e / t - 1)) / 50 + 1, n && (r = Math.max(r, n), r /= Math.log(1 + 50 * Math.max(0, n / e - 1)) / 50 + 1), ar(r, n / 2, t * 2);
}
function bs(e, t, n, r) {
	return t = t === void 0 || t, (function(i, a, o, s) {
		if (i !== void 0) {
			let c = e[0], l = e[e.length - 1], u = n ? vs(c, n, o, !!r) : c;
			if (s) return t ? ys(i, u, l) : ar(i, l, u);
			let d = Math.floor(Cn(e, Math.min(u, i), a));
			return e[d] > u && d < e.length - 1 ? e[d + 1] : e[d];
		}
	});
}
function xs(e, t, n, r, i, a) {
	return r = r === void 0 || r, n = n === void 0 ? 0 : n, (function(o, s, c, l) {
		if (o !== void 0) {
			let u = i ? vs(t, i, c, !!a) : t;
			if (l) return r ? ys(o, u, n) : ar(o, n, u);
			let d = Math.ceil(Math.log(t / u) / Math.log(e) - 1e-9), f = -s * .499999999 + .5, p = Math.floor(Math.log(t / Math.min(u, o)) / Math.log(e) + f), m = t / e ** +Math.max(d, p);
			return ar(m, n, u);
		}
	});
}
function Ss(e, t, n, r, i) {
	return n = n === void 0 || n, (function(a, o, s, c) {
		if (a !== void 0) {
			let o = r ? vs(e, r, s, !!i) : e;
			return !n || !c ? ar(a, t, o) : ys(a, o, t);
		}
	});
}
// node_modules/ol/rotationconstraint.js
function Cs(e) {
	if (e !== void 0) return 0;
}
function ws(e) {
	if (e !== void 0) return e;
}
function Ts(e) {
	let t = 2 * Math.PI / e;
	return (function(e, n) {
		if (n) return e;
		if (e !== void 0) return e = Math.floor(e / t + .5) * t, e;
	});
}
function Es(e) {
	let t = e === void 0 ? Hn(5) : e;
	return (function(e, n) {
		return n || e === void 0 ? e : Math.abs(e) <= t ? 0 : e;
	});
}
// node_modules/ol/View.js
var Ds = 0, Os = class extends an {
	constructor(e) {
		super(), this.on, this.once, this.un, e = Object.assign({}, e), this.hints_ = [0, 0], this.animations_ = [], this.updateAnimationKey_, this.projection_ = Wn(e.projection, "EPSG:3857"), this.viewportSize_ = [100, 100], this.targetCenter_ = null, this.targetResolution_, this.targetRotation_, this.nextCenter_ = null, this.nextResolution_, this.nextRotation_, this.cancelAnchor_ = void 0, e.projection && yn(), e.center && (e.center = ln(e.center, this.projection_)), e.extent && (e.extent = pn(e.extent, this.projection_)), this.applyOptions_(e);
	}
	applyOptions_(e) {
		let t = Object.assign({}, e);
		for (let e in So) delete t[e];
		this.setProperties(t, !0);
		let n = js(e);
		this.maxResolution_ = n.maxResolution, this.minResolution_ = n.minResolution, this.zoomFactor_ = n.zoomFactor, this.resolutions_ = e.resolutions, this.padding_ = e.padding, this.minZoom_ = n.minZoom;
		let r = As(e), i = n.constraint, a = Ms(e);
		this.constraints_ = {
			center: r,
			resolution: i,
			rotation: a
		}, this.setRotation(e.rotation === void 0 ? 0 : e.rotation), this.setCenterInternal(e.center === void 0 ? null : e.center), e.resolution === void 0 ? e.zoom !== void 0 && this.setZoom(e.zoom) : this.setResolution(e.resolution);
	}
	get padding() {
		return this.padding_;
	}
	set padding(e) {
		let t = this.padding_;
		this.padding_ = e;
		let n = this.getCenterInternal();
		if (n) {
			let r = e || [
				0,
				0,
				0,
				0
			];
			t ||= [
				0,
				0,
				0,
				0
			];
			let i = this.getResolution(), a = i / 2 * (r[3] - t[3] + t[1] - r[1]), o = i / 2 * (r[0] - t[0] + t[2] - r[2]);
			this.setCenterInternal([n[0] + a, n[1] - o]);
		}
	}
	getUpdatedOptions_(e) {
		let t = this.getProperties();
		return t.resolution === void 0 ? t.zoom = this.getZoom() : t.resolution = this.getResolution(), t.center = this.getCenterInternal(), t.rotation = this.getRotation(), Object.assign({}, t, e);
	}
	animate(e) {
		this.isDef() && !this.getAnimating() && this.resolveConstraints(0);
		let t = Array(arguments.length);
		for (let e = 0; e < t.length; ++e) {
			let n = arguments[e];
			n.center && (n = Object.assign({}, n), n.center = ln(n.center, this.getProjection())), n.anchor && (n = Object.assign({}, n), n.anchor = ln(n.anchor, this.getProjection())), t[e] = n;
		}
		this.animateInternal.apply(this, t);
	}
	animateInternal(e) {
		let t = arguments.length, n;
		t > 1 && typeof arguments[t - 1] == "function" && (n = arguments[t - 1], --t);
		let r = 0;
		for (; r < t && !this.isDef(); ++r) {
			let e = arguments[r];
			e.center && this.setCenterInternal(e.center), e.zoom === void 0 ? e.resolution && this.setResolution(e.resolution) : this.setZoom(e.zoom), e.rotation !== void 0 && this.setRotation(e.rotation);
		}
		if (r === t) {
			n && ks(n, !0);
			return;
		}
		let i = Date.now(), a = this.targetCenter_.slice(), o = this.targetResolution_, s = this.targetRotation_, c = [];
		for (; r < t; ++r) {
			let e = arguments[r], t = {
				start: i,
				complete: !1,
				anchor: e.anchor,
				duration: e.duration === void 0 ? 1e3 : e.duration,
				easing: e.easing || Mn,
				callback: n
			};
			if (e.center && (t.sourceCenter = a, t.targetCenter = e.center.slice(), a = t.targetCenter), e.zoom === void 0 ? e.resolution && (t.sourceResolution = o, t.targetResolution = e.resolution, o = t.targetResolution) : (t.sourceResolution = o, t.targetResolution = this.getResolutionForZoom(e.zoom), o = t.targetResolution), e.rotation !== void 0) {
				t.sourceRotation = s;
				let n = lr(e.rotation - s + Math.PI, 2 * Math.PI) - Math.PI;
				t.targetRotation = s + n, s = t.targetRotation;
			}
			Ns(t) ? t.complete = !0 : i += t.duration, c.push(t);
		}
		this.animations_.push(c), this.setHint(xo.ANIMATING, 1), this.updateAnimations_();
	}
	getAnimating() {
		return this.hints_[xo.ANIMATING] > 0;
	}
	getInteracting() {
		return this.hints_[xo.INTERACTING] > 0;
	}
	cancelAnimations() {
		this.setHint(xo.ANIMATING, -this.hints_[xo.ANIMATING]);
		let e;
		for (let t = 0, n = this.animations_.length; t < n; ++t) {
			let n = this.animations_[t];
			if (n[0].callback && ks(n[0].callback, !1), !e) for (let t = 0, r = n.length; t < r; ++t) {
				let r = n[t];
				if (!r.complete) {
					e = r.anchor;
					break;
				}
			}
		}
		this.animations_.length = 0, this.cancelAnchor_ = e, this.nextCenter_ = null, this.nextResolution_ = NaN, this.nextRotation_ = NaN;
	}
	updateAnimations_() {
		if (this.updateAnimationKey_ !== void 0 && (cancelAnimationFrame(this.updateAnimationKey_), this.updateAnimationKey_ = void 0), !this.getAnimating()) return;
		let e = Date.now(), t = !1;
		for (let n = this.animations_.length - 1; n >= 0; --n) {
			let r = this.animations_[n], i = !0;
			for (let n = 0, a = r.length; n < a; ++n) {
				let a = r[n];
				if (a.complete) continue;
				let o = e - a.start, s = a.duration > 0 ? o / a.duration : 1;
				s >= 1 ? (a.complete = !0, s = 1) : i = !1;
				let c = a.easing(s);
				if (a.sourceCenter) {
					let e = a.sourceCenter[0], t = a.sourceCenter[1], n = a.targetCenter[0], r = a.targetCenter[1];
					this.nextCenter_ = a.targetCenter;
					let i = e + c * (n - e), o = t + c * (r - t);
					this.targetCenter_ = [i, o];
				}
				if (a.sourceResolution && a.targetResolution) {
					let e = c === 1 ? a.targetResolution : a.sourceResolution + c * (a.targetResolution - a.sourceResolution);
					if (a.anchor) {
						let t = this.getViewportSize_(this.getRotation()), n = this.constraints_.resolution(e, 0, t, !0);
						this.targetCenter_ = this.calculateCenterZoom(n, a.anchor);
					}
					this.nextResolution_ = a.targetResolution, this.targetResolution_ = e, this.applyTargetState_(!0);
				}
				if (a.sourceRotation !== void 0 && a.targetRotation !== void 0) {
					let e = c === 1 ? lr(a.targetRotation + Math.PI, 2 * Math.PI) - Math.PI : a.sourceRotation + c * (a.targetRotation - a.sourceRotation);
					if (a.anchor) {
						let t = this.constraints_.rotation(e, !0);
						this.targetCenter_ = this.calculateCenterRotate(t, a.anchor);
					}
					this.nextRotation_ = a.targetRotation, this.targetRotation_ = e;
				}
				if (this.applyTargetState_(!0), t = !0, !a.complete) break;
			}
			if (i) {
				this.animations_[n] = null, this.setHint(xo.ANIMATING, -1), this.nextCenter_ = null, this.nextResolution_ = NaN, this.nextRotation_ = NaN;
				let e = r[0].callback;
				e && ks(e, !0);
			}
		}
		this.animations_ = this.animations_.filter(Boolean), t && this.updateAnimationKey_ === void 0 && (this.updateAnimationKey_ = requestAnimationFrame(this.updateAnimations_.bind(this)));
	}
	calculateCenterRotate(e, t) {
		let n, r = this.getCenterInternal();
		return r !== void 0 && (n = [r[0] - t[0], r[1] - t[1]], Zn(n, e - this.getRotation()), en(n, t)), n;
	}
	calculateCenterZoom(e, t) {
		let n, r = this.getCenterInternal(), i = this.getResolution();
		return r !== void 0 && i !== void 0 && (n = [t[0] - e * (t[0] - r[0]) / i, t[1] - e * (t[1] - r[1]) / i]), n;
	}
	getViewportSize_(e) {
		let t = this.viewportSize_;
		if (e) {
			let n = t[0], r = t[1];
			return [Math.abs(n * Math.cos(e)) + Math.abs(r * Math.sin(e)), Math.abs(n * Math.sin(e)) + Math.abs(r * Math.cos(e))];
		}
		return t;
	}
	setViewportSize(e) {
		this.viewportSize_ = Array.isArray(e) ? e.slice() : [100, 100], this.getAnimating() || this.resolveConstraints(0);
	}
	getCenter() {
		let e = this.getCenterInternal();
		return e && fn(e, this.getProjection());
	}
	getCenterInternal() {
		return this.get(So.CENTER);
	}
	getConstraints() {
		return this.constraints_;
	}
	getConstrainResolution() {
		return this.get("constrainResolution");
	}
	getHints(e) {
		return e === void 0 ? this.hints_.slice() : (e[0] = this.hints_[0], e[1] = this.hints_[1], e);
	}
	calculateExtent(e) {
		let t = this.calculateExtentInternal(e);
		return Dn(t, this.getProjection());
	}
	calculateExtentInternal(e) {
		e ||= this.getViewportSizeMinusPadding_();
		let t = this.getCenterInternal();
		Bn(t, "The view center is not defined");
		let n = this.getResolution();
		Bn(n !== void 0, "The view resolution is not defined");
		let r = this.getRotation();
		return Bn(r !== void 0, "The view rotation is not defined"), yr(t, n, r, e);
	}
	getMaxResolution() {
		return this.maxResolution_;
	}
	getMinResolution() {
		return this.minResolution_;
	}
	getMaxZoom() {
		return this.getZoomForResolution(this.minResolution_);
	}
	setMaxZoom(e) {
		this.applyOptions_(this.getUpdatedOptions_({ maxZoom: e }));
	}
	getMinZoom() {
		return this.getZoomForResolution(this.maxResolution_);
	}
	setMinZoom(e) {
		this.applyOptions_(this.getUpdatedOptions_({ minZoom: e }));
	}
	setConstrainResolution(e) {
		this.applyOptions_(this.getUpdatedOptions_({ constrainResolution: e }));
	}
	getProjection() {
		return this.projection_;
	}
	getResolution() {
		return this.get(So.RESOLUTION);
	}
	getResolutions() {
		return this.resolutions_;
	}
	getResolutionForExtent(e, t) {
		return this.getResolutionForExtentInternal(pn(e, this.getProjection()), t);
	}
	getResolutionForExtentInternal(e, t) {
		t ||= this.getViewportSizeMinusPadding_();
		let n = Cr(e) / t[0], r = vr(e) / t[1];
		return Math.max(n, r);
	}
	getResolutionForValueFunction(e) {
		e ||= 2;
		let t = this.getConstrainedResolution(this.maxResolution_), n = this.minResolution_, r = Math.log(t / n) / Math.log(e);
		return (function(n) {
			return t / e ** +(n * r);
		});
	}
	getRotation() {
		return this.get(So.ROTATION);
	}
	getValueForResolutionFunction(e) {
		let t = Math.log(e || 2), n = this.getConstrainedResolution(this.maxResolution_), r = this.minResolution_, i = Math.log(n / r) / t;
		return (function(e) {
			return Math.log(n / e) / t / i;
		});
	}
	getViewportSizeMinusPadding_(e) {
		let t = this.getViewportSize_(e), n = this.padding_;
		return n && (t = [t[0] - n[1] - n[3], t[1] - n[0] - n[2]]), t;
	}
	getState() {
		let e = this.getProjection(), t = this.getResolution(), n = this.getRotation(), r = this.getCenterInternal(), i = this.padding_;
		if (i) {
			let e = this.getViewportSizeMinusPadding_();
			r = Ps(r, this.getViewportSize_(), [e[0] / 2 + i[3], e[1] / 2 + i[0]], t, n);
		}
		return {
			center: r.slice(0),
			projection: e === void 0 ? null : e,
			resolution: t,
			nextCenter: this.nextCenter_,
			nextResolution: this.nextResolution_,
			nextRotation: this.nextRotation_,
			rotation: n,
			zoom: this.getZoom()
		};
	}
	getViewStateAndExtent() {
		return {
			viewState: this.getState(),
			extent: this.calculateExtent()
		};
	}
	getZoom() {
		let e, t = this.getResolution();
		return t !== void 0 && (e = this.getZoomForResolution(t)), e;
	}
	getZoomForResolution(e) {
		let t = this.minZoom_ || 0, n, r;
		if (this.resolutions_) {
			let i = Cn(this.resolutions_, e, 1);
			t = i, n = this.resolutions_[i], r = i == this.resolutions_.length - 1 ? 2 : n / this.resolutions_[i + 1];
		} else n = this.maxResolution_, r = this.zoomFactor_;
		return t + Math.log(n / e) / Math.log(r);
	}
	getResolutionForZoom(e) {
		if (this.resolutions_?.length) {
			if (this.resolutions_.length === 1) return this.resolutions_[0];
			let t = ar(Math.floor(e), 0, this.resolutions_.length - 2), n = this.resolutions_[t] / this.resolutions_[t + 1];
			return this.resolutions_[t] / n ** +ar(e - t, 0, 1);
		}
		return this.maxResolution_ / this.zoomFactor_ ** +(e - this.minZoom_);
	}
	fit(e, t) {
		let n;
		if (Bn(Array.isArray(e) || typeof e.getSimplifiedGeometry == "function", "Invalid extent or geometry provided as `geometry`"), Array.isArray(e)) Bn(!br(e), "Cannot fit empty extent provided as `geometry`"), n = _s(pn(e, this.getProjection()));
		else if (e.getType() === "Circle") {
			let t = pn(e.getExtent(), this.getProjection());
			n = _s(t), n.rotate(this.getRotation(), _r(t));
		} else {
			let t = kn();
			n = t ? e.clone().transform(t, this.getProjection()) : e;
		}
		this.fitInternal(n, t);
	}
	rotatedExtentForGeometry(e) {
		let t = this.getRotation(), n = Math.cos(t), r = Math.sin(-t), i = e.getFlatCoordinates(), a = e.getStride(), o = Infinity, s = Infinity, c = -Infinity, l = -Infinity;
		for (let e = 0, t = i.length; e < t; e += a) {
			let t = i[e] * n - i[e + 1] * r, a = i[e] * r + i[e + 1] * n;
			o = Math.min(o, t), s = Math.min(s, a), c = Math.max(c, t), l = Math.max(l, a);
		}
		return [
			o,
			s,
			c,
			l
		];
	}
	fitInternal(e, t) {
		t ||= {};
		let n = t.size;
		n ||= this.getViewportSizeMinusPadding_();
		let r = t.padding === void 0 ? [
			0,
			0,
			0,
			0
		] : t.padding, i = t.nearest !== void 0 && t.nearest, a;
		a = t.minResolution === void 0 ? t.maxZoom === void 0 ? 0 : this.getResolutionForZoom(t.maxZoom) : t.minResolution;
		let o = this.rotatedExtentForGeometry(e), s = this.getResolutionForExtentInternal(o, [n[0] - r[1] - r[3], n[1] - r[0] - r[2]]);
		s = isNaN(s) ? a : Math.max(s, a), s = this.getConstrainedResolution(s, +!i);
		let c = this.getRotation(), l = Math.sin(c), u = Math.cos(c), d = _r(o);
		d[0] += (r[1] - r[3]) / 2 * s, d[1] += (r[0] - r[2]) / 2 * s;
		let f = d[0] * u - d[1] * l, p = d[1] * u + d[0] * l, m = this.getConstrainedCenter([f, p], s), h = t.callback ? t.callback : Kn;
		t.duration === void 0 ? (this.targetResolution_ = s, this.targetCenter_ = m, this.applyTargetState_(!1, !0), ks(h, !0)) : this.animateInternal({
			resolution: s,
			center: m,
			duration: t.duration,
			easing: t.easing
		}, h);
	}
	centerOn(e, t, n) {
		this.centerOnInternal(ln(e, this.getProjection()), t, n);
	}
	centerOnInternal(e, t, n) {
		this.setCenterInternal(Ps(e, t, n, this.getResolution(), this.getRotation()));
	}
	calculateCenterShift(e, t, n, r) {
		let i, a = this.padding_;
		if (a && e) {
			let o = this.getViewportSizeMinusPadding_(-n), s = Ps(e, r, [o[0] / 2 + a[3], o[1] / 2 + a[0]], t, n);
			i = [e[0] - s[0], e[1] - s[1]];
		}
		return i;
	}
	isDef() {
		return !!this.getCenterInternal() && this.getResolution() !== void 0;
	}
	adjustCenter(e) {
		let t = fn(this.targetCenter_, this.getProjection());
		this.setCenter([t[0] + e[0], t[1] + e[1]]);
	}
	adjustCenterInternal(e) {
		let t = this.targetCenter_;
		this.setCenterInternal([t[0] + e[0], t[1] + e[1]]);
	}
	adjustResolution(e, t) {
		t &&= ln(t, this.getProjection()), this.adjustResolutionInternal(e, t);
	}
	adjustResolutionInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.getViewportSize_(this.getRotation()), i = this.constraints_.resolution(this.targetResolution_ * e, 0, r, n);
		t && (this.targetCenter_ = this.calculateCenterZoom(i, t)), this.targetResolution_ *= e, this.applyTargetState_();
	}
	adjustZoom(e, t) {
		this.adjustResolution(this.zoomFactor_ ** +-e, t);
	}
	adjustRotation(e, t) {
		t &&= ln(t, this.getProjection()), this.adjustRotationInternal(e, t);
	}
	adjustRotationInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.constraints_.rotation(this.targetRotation_ + e, n);
		t && (this.targetCenter_ = this.calculateCenterRotate(r, t)), this.targetRotation_ += e, this.applyTargetState_();
	}
	setCenter(e) {
		this.setCenterInternal(e && ln(e, this.getProjection()));
	}
	setCenterInternal(e) {
		this.targetCenter_ = e, this.applyTargetState_();
	}
	setHint(e, t) {
		return this.hints_[e] += t, this.changed(), this.hints_[e];
	}
	setResolution(e) {
		this.targetResolution_ = e, this.applyTargetState_();
	}
	setRotation(e) {
		this.targetRotation_ = e, this.applyTargetState_();
	}
	setZoom(e) {
		this.setResolution(this.getResolutionForZoom(e));
	}
	applyTargetState_(e, t) {
		let n = this.getAnimating() || this.getInteracting() || t, r = this.constraints_.rotation(this.targetRotation_, n), i = this.getViewportSize_(r), a = this.constraints_.resolution(this.targetResolution_, 0, i, n), o = this.constraints_.center(this.targetCenter_, a, i, n, this.calculateCenterShift(this.targetCenter_, a, r, i));
		this.get(So.ROTATION) !== r && this.set(So.ROTATION, r), this.get(So.RESOLUTION) !== a && (this.set(So.RESOLUTION, a), this.set("zoom", this.getZoom(), !0)), o && this.get(So.CENTER) && sr(this.get(So.CENTER), o) || this.set(So.CENTER, o), this.getAnimating() && !e && this.cancelAnimations(), this.cancelAnchor_ = void 0;
	}
	resolveConstraints(e, t, n) {
		e = e === void 0 ? 200 : e;
		let r = t || 0, i = this.constraints_.rotation(this.targetRotation_), a = this.getViewportSize_(i), o = this.constraints_.resolution(this.targetResolution_, r, a), s = this.constraints_.center(this.targetCenter_, o, a, !1, this.calculateCenterShift(this.targetCenter_, o, i, a));
		e === 0 && !this.cancelAnchor_ ? (this.targetResolution_ = o, this.targetRotation_ = i, this.targetCenter_ = s, this.applyTargetState_()) : (n ||= e === 0 ? this.cancelAnchor_ : void 0, this.cancelAnchor_ = void 0, this.getResolution() === o && this.getRotation() === i && this.getCenterInternal() && sr(this.getCenterInternal(), s) || (this.getAnimating() && this.cancelAnimations(), this.animateInternal({
			rotation: i,
			center: s,
			resolution: o,
			duration: e,
			easing: jn,
			anchor: n
		})));
	}
	beginInteraction() {
		this.resolveConstraints(0), this.setHint(xo.INTERACTING, 1);
	}
	endInteraction(e, t, n) {
		n &&= ln(n, this.getProjection()), this.endInteractionInternal(e, t, n);
	}
	endInteractionInternal(e, t, n) {
		this.getInteracting() && (this.setHint(xo.INTERACTING, -1), this.resolveConstraints(e, t, n));
	}
	getConstrainedCenter(e, t) {
		let n = this.getViewportSize_(this.getRotation());
		return this.constraints_.center(e, t || this.getResolution(), n);
	}
	getConstrainedZoom(e, t) {
		let n = this.getResolutionForZoom(e);
		return this.getZoomForResolution(this.getConstrainedResolution(n, t));
	}
	getConstrainedResolution(e, t) {
		t ||= 0;
		let n = this.getViewportSize_(this.getRotation());
		return this.constraints_.resolution(e, t, n);
	}
};
function ks(e, t) {
	setTimeout(function() {
		e(t);
	}, 0);
}
function As(e) {
	if (e.extent !== void 0) {
		let t = e.smoothExtentConstraint === void 0 || e.smoothExtentConstraint;
		return Co(e.extent, e.constrainOnlyCenter, t);
	}
	let t = Wn(e.projection, "EPSG:3857");
	if (e.multiWorld !== !0 && t.isGlobal()) {
		let e = t.getExtent().slice();
		return e[0] = -Infinity, e[2] = Infinity, Co(e, !1, !1);
	}
	return wo;
}
function js(e) {
	let t, n, r, i = e.minZoom === void 0 ? Ds : e.minZoom, a = e.maxZoom === void 0 ? 28 : e.maxZoom, o = e.zoomFactor === void 0 ? 2 : e.zoomFactor, s = e.multiWorld !== void 0 && e.multiWorld, c = e.smoothResolutionConstraint === void 0 || e.smoothResolutionConstraint, l = e.showFullExtent !== void 0 && e.showFullExtent, u = Wn(e.projection, "EPSG:3857"), d = u.getExtent(), f = e.constrainOnlyCenter, p = e.extent;
	if (!s && !p && u.isGlobal() && (f = !1, p = d), e.resolutions !== void 0) {
		let o = e.resolutions;
		n = o[i], r = o[a] === void 0 ? o[o.length - 1] : o[a], t = e.constrainResolution ? bs(o, c, !f && p, l) : Ss(n, r, c, !f && p, l);
	} else {
		let s = (d ? Math.max(Cr(d), vr(d)) : 360 * tr.degrees / u.getMetersPerUnit()) / 256 / 2 ** Ds, m = s / 2 ** 28;
		n = e.maxResolution, n === void 0 ? n = s / o ** +i : i = 0, r = e.minResolution, r === void 0 && (r = e.maxZoom === void 0 ? m : e.maxResolution === void 0 ? s / o ** +a : n / o ** +a), a = i + Math.floor(Math.log(n / r) / Math.log(o)), r = n / o ** +(a - i), t = e.constrainResolution ? xs(o, n, r, c, !f && p, l) : Ss(n, r, c, !f && p, l);
	}
	return {
		constraint: t,
		maxResolution: n,
		minResolution: r,
		minZoom: i,
		zoomFactor: o
	};
}
function Ms(e) {
	if (e.enableRotation === void 0 || e.enableRotation) {
		let t = e.constrainRotation;
		return t === void 0 || t === !0 ? Es() : t === !1 ? ws : typeof t == "number" ? Ts(t) : ws;
	}
	return Cs;
}
function Ns(e) {
	return !(e.sourceCenter && e.targetCenter && !sr(e.sourceCenter, e.targetCenter) || e.sourceResolution !== e.targetResolution || e.sourceRotation !== e.targetRotation);
}
function Ps(e, t, n, r, i) {
	let a = Math.cos(-i), o = Math.sin(-i), s = e[0] * a - e[1] * o, c = e[1] * a + e[0] * o;
	return s += (t[0] / 2 - n[0]) * r, c += (n[1] - t[1] / 2) * r, o = -o, [s * a - c * o, c * a + s * o];
}
// node_modules/ol/css.js
var Fs = "ol-hidden", Is = "ol-selectable", Ls = "ol-unselectable", Rs = "ol-control", zs = "ol-collapsed", Bs = /* @__PURE__ */ RegExp("^\\s*(?=(?:(?:[-a-z]+\\s*){0,2}(italic|oblique))?)(?=(?:(?:[-a-z]+\\s*){0,2}(small-caps))?)(?=(?:(?:[-a-z]+\\s*){0,2}(bold(?:er)?|lighter|[1-9]00 ))?)(?:(?:normal|\\1|\\2|\\3)\\s*){0,3}((?:xx?-)?(?:small|large)|medium|smaller|larger|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx]))(?:\\s*\\/\\s*(normal|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx])?))?\\s*([-,\\\"\\'\\sa-z0-9]+?)\\s*$", "i"), Vs = [
	"style",
	"variant",
	"weight",
	"size",
	"lineHeight",
	"family"
], Hs = {
	normal: 400,
	bold: 700
}, Us = function(e) {
	let t = e.match(Bs);
	if (!t) return null;
	let n = {
		lineHeight: "normal",
		size: "1.2em",
		style: "normal",
		weight: "400",
		variant: "normal"
	};
	for (let e = 0, r = Vs.length; e < r; ++e) {
		let r = t[e + 1];
		r !== void 0 && (n[Vs[e]] = typeof r == "string" ? r.trim() : r);
	}
	return isNaN(Number(n.weight)) && n.weight in Hs && (n.weight = Hs[n.weight]), n.families = n.family.split(/,\s?/).map((e) => e.trim().replace(/^['"]|['"]$/g, "")), n;
}, Ws = class extends an {
	constructor(e) {
		super();
		let t = e.element;
		t && !e.target && !t.style.pointerEvents && (t.style.pointerEvents = "auto"), this.element = t || null, this.target_ = null, this.map_ = null, this.listenerKeys = [], e.render && (this.render = e.render), e.target && this.setTarget(e.target);
	}
	disposeInternal() {
		this.element?.remove(), super.disposeInternal();
	}
	getMap() {
		return this.map_;
	}
	setMap(e) {
		this.map_ && this.element?.remove();
		for (let e = 0, t = this.listenerKeys.length; e < t; ++e) On(this.listenerKeys[e]);
		if (this.listenerKeys.length = 0, this.map_ = e, e) {
			let t = this.target_ ?? e.getOverlayContainerStopEvent();
			this.element && t && t.appendChild(this.element), this.render !== Kn && this.listenerKeys.push(H(e, ho.POSTRENDER, this.render, this)), e.render();
		}
	}
	render(e) {}
	setTarget(e) {
		this.target_ = typeof e == "string" ? document.getElementById(e) : e;
	}
}, Gs = class extends Ws {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			render: e.render,
			target: e.target
		}), this.ulElement_ = document.createElement("ul"), this.collapsed_ = e.collapsed === void 0 || e.collapsed, this.userCollapsed_ = this.collapsed_, this.overrideCollapsible_ = e.collapsible !== void 0, this.collapsible_ = e.collapsible === void 0 || e.collapsible, this.collapsible_ || (this.collapsed_ = !1), this.attributions_ = e.attributions;
		let t = e.className === void 0 ? "ol-attribution" : e.className, n = e.tipLabel === void 0 ? "Attributions" : e.tipLabel, r = e.expandClassName === void 0 ? t + "-expand" : e.expandClassName, i = e.collapseLabel === void 0 ? "›" : e.collapseLabel, a = e.collapseClassName === void 0 ? t + "-collapse" : e.collapseClassName;
		typeof i == "string" ? (this.collapseLabel_ = document.createElement("span"), this.collapseLabel_.textContent = i, this.collapseLabel_.className = a) : this.collapseLabel_ = i;
		let o = e.label === void 0 ? "i" : e.label;
		typeof o == "string" ? (this.label_ = document.createElement("span"), this.label_.textContent = o, this.label_.className = r) : this.label_ = o;
		let s = this.collapsible_ && !this.collapsed_ ? this.collapseLabel_ : this.label_;
		this.toggleButton_ = document.createElement("button"), this.toggleButton_.setAttribute("type", "button"), this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)), this.toggleButton_.title = n, this.toggleButton_.appendChild(s), this.toggleButton_.addEventListener(W.CLICK, this.handleClick_.bind(this), !1);
		let c = t + " " + Ls + " " + Rs + (this.collapsed_ && this.collapsible_ ? " " + zs : "") + (this.collapsible_ ? "" : " ol-uncollapsible"), l = this.element;
		l.className = c, l.appendChild(this.toggleButton_), l.appendChild(this.ulElement_), this.renderedAttributions_ = [], this.renderedVisible_ = !0;
	}
	collectSourceAttributions_(e) {
		let t = this.getMap();
		if (!t) return [];
		let n = t.getAllLayers(), r = new Set(n.flatMap((t) => t.getAttributions(e)));
		if (this.attributions_ !== void 0 && (Array.isArray(this.attributions_) ? this.attributions_.forEach((e) => r.add(e)) : r.add(this.attributions_)), !this.overrideCollapsible_) {
			let e = !n.some((e) => e.getSource()?.getAttributionsCollapsible() === !1);
			this.setCollapsible(e);
		}
		return Array.from(r);
	}
	async updateElement_(e) {
		let t = this.element;
		if (!t) return;
		if (!e) {
			this.renderedVisible_ &&= (t.style.display = "none", !1);
			return;
		}
		let n = await Promise.all(this.collectSourceAttributions_(e).map((e) => Gn(() => e))), r = n.length > 0;
		if (this.renderedVisible_ != r && (t.style.display = r ? "" : "none", this.renderedVisible_ = r), !un(n, this.renderedAttributions_)) {
			$n(this.ulElement_);
			for (let e = 0, t = n.length; e < t; ++e) {
				let t = document.createElement("li");
				t.innerHTML = n[e], this.ulElement_.appendChild(t);
			}
			this.renderedAttributions_ = n;
		}
	}
	handleClick_(e) {
		e.preventDefault(), this.handleToggle_(), this.userCollapsed_ = this.collapsed_;
	}
	handleToggle_() {
		let e = this.element;
		e && (e.classList.toggle(zs), this.collapsed_ ? Vn(this.collapseLabel_, this.label_) : Vn(this.label_, this.collapseLabel_), this.collapsed_ = !this.collapsed_, this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)));
	}
	getCollapsible() {
		return this.collapsible_;
	}
	setCollapsible(e) {
		if (this.collapsible_ === e) return;
		this.collapsible_ = e;
		let t = this.element;
		t && (t.classList.toggle("ol-uncollapsible"), this.userCollapsed_ && this.handleToggle_());
	}
	setCollapsed(e) {
		this.userCollapsed_ = e, this.collapsible_ && this.collapsed_ !== e && this.handleToggle_();
	}
	getCollapsed() {
		return this.collapsed_;
	}
	render(e) {
		this.updateElement_(e.frameState);
	}
}, Ks = class extends Ws {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			render: e.render,
			target: e.target
		});
		let t = e.className === void 0 ? "ol-rotate" : e.className, n = e.label === void 0 ? "⇧" : e.label, r = e.compassClassName === void 0 ? "ol-compass" : e.compassClassName;
		this.label_, typeof n == "string" ? (this.label_ = document.createElement("span"), this.label_.className = r, this.label_.textContent = n) : (this.label_ = n, this.label_.classList.add(r));
		let i = e.tipLabel ? e.tipLabel : "Reset rotation", a = document.createElement("button");
		a.className = t + "-reset", a.setAttribute("type", "button"), a.title = i, a.appendChild(this.label_), a.addEventListener(W.CLICK, this.handleClick_.bind(this), !1);
		let o = t + " " + Ls + " " + Rs, s = this.element;
		s.className = o, s.appendChild(a), this.callResetNorth_ = e.resetNorth ? e.resetNorth : void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.autoHide_ = e.autoHide === void 0 || e.autoHide, this.rotation_ = void 0, this.autoHide_ && this.element.classList.add(Fs);
	}
	handleClick_(e) {
		e.preventDefault(), this.callResetNorth_ === void 0 ? this.resetNorth_() : this.callResetNorth_();
	}
	resetNorth_() {
		let e = this.getMap();
		if (!e) return;
		let t = e.getView();
		if (!t) return;
		let n = t.getRotation();
		n !== void 0 && (this.duration_ > 0 && n % (2 * Math.PI) != 0 ? t.animate({
			rotation: 0,
			duration: this.duration_,
			easing: jn
		}) : t.setRotation(0));
	}
	render(e) {
		let t = e.frameState;
		if (!t) return;
		let n = t.viewState.rotation;
		if (n != this.rotation_) {
			let e = "rotate(" + n + "rad)", t = this.element;
			if (this.autoHide_ && t) {
				let e = t.classList.contains(Fs);
				!e && n === 0 ? t.classList.add(Fs) : e && n !== 0 && t.classList.remove(Fs);
			}
			this.label_.style.transform = e;
		}
		this.rotation_ = n;
	}
}, qs = class extends Ws {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			target: e.target
		});
		let t = e.className === void 0 ? "ol-zoom" : e.className, n = e.delta === void 0 ? 1 : e.delta, r = e.zoomInClassName === void 0 ? t + "-in" : e.zoomInClassName, i = e.zoomOutClassName === void 0 ? t + "-out" : e.zoomOutClassName, a = e.zoomInLabel === void 0 ? "+" : e.zoomInLabel, o = e.zoomOutLabel === void 0 ? "–" : e.zoomOutLabel, s = e.zoomInTipLabel === void 0 ? "Zoom in" : e.zoomInTipLabel, c = e.zoomOutTipLabel === void 0 ? "Zoom out" : e.zoomOutTipLabel, l = document.createElement("button");
		l.className = r, l.setAttribute("type", "button"), l.title = s, l.appendChild(typeof a == "string" ? document.createTextNode(a) : a), l.addEventListener(W.CLICK, this.handleClick_.bind(this, n), !1);
		let u = document.createElement("button");
		u.className = i, u.setAttribute("type", "button"), u.title = c, u.appendChild(typeof o == "string" ? document.createTextNode(o) : o), u.addEventListener(W.CLICK, this.handleClick_.bind(this, -n), !1);
		let d = t + " " + Ls + " " + Rs, f = this.element;
		f.className = d, f.appendChild(l), f.appendChild(u), this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleClick_(e, t) {
		t.preventDefault(), this.zoomByDelta_(e);
	}
	zoomByDelta_(e) {
		let t = this.getMap();
		if (!t) return;
		let n = t.getView();
		if (!n) return;
		let r = n.getZoom();
		if (r !== void 0) {
			let t = n.getConstrainedZoom(r + e);
			if (t === void 0) return;
			this.duration_ > 0 ? (n.getAnimating() && n.cancelAnimations(), n.animate({
				zoom: t,
				duration: this.duration_,
				easing: jn
			})) : n.setZoom(t);
		}
	}
};
// node_modules/ol/control/defaults.js
function Js(e) {
	e ||= {};
	let t = new co();
	return (e.zoom === void 0 || e.zoom) && t.push(new qs(e.zoomOptions)), (e.rotate === void 0 || e.rotate) && t.push(new Ks(e.rotateOptions)), (e.attribution === void 0 || e.attribution) && t.push(new Gs(e.attributionOptions)), t;
}
// node_modules/ol/interaction/Property.js
var Ys = { ACTIVE: "active" }, Xs = class extends an {
	constructor(e) {
		super(), this.on, this.once, this.un, e && e.handleEvent && (this.handleEvent = e.handleEvent), this.map_ = null, this.setActive(!0);
	}
	getActive() {
		return this.get(Ys.ACTIVE);
	}
	getMap() {
		return this.map_;
	}
	handleEvent(e) {
		return !0;
	}
	setActive(e) {
		this.set(Ys.ACTIVE, e);
	}
	setMap(e) {
		this.map_ = e;
	}
};
function Zs(e, t, n) {
	let r = e.getCenterInternal();
	if (r) {
		let i = [r[0] + t[0], r[1] + t[1]];
		e.animateInternal({
			duration: n === void 0 ? 250 : n,
			easing: Sn,
			center: e.getConstrainedCenter(i)
		});
	}
}
function Qs(e, t, n, r) {
	let i = e.getZoom();
	if (i === void 0) return;
	let a = e.getConstrainedZoom(i + t);
	if (a === void 0) return;
	let o = e.getResolutionForZoom(a);
	o !== void 0 && (e.getAnimating() && e.cancelAnimations(), e.animate({
		resolution: o,
		anchor: n,
		duration: r === void 0 ? 250 : r,
		easing: jn
	}));
}
// node_modules/ol/interaction/DoubleClickZoom.js
var $s = class extends Xs {
	constructor(e) {
		super(), e ||= {}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == fo.DBLCLICK) {
			let n = e.originalEvent, r = e.map, i = e.coordinate, a = n.shiftKey ? -this.delta_ : this.delta_;
			Qs(r.getView(), a, i, this.duration_), n.preventDefault(), t = !0;
		}
		return !t;
	}
};
// node_modules/ol/events/condition.js
function ec(e) {
	let t = arguments;
	return function(e) {
		let n = !0;
		for (let r = 0, i = t.length; r < i && (n &&= t[r](e), n); ++r);
		return n;
	};
}
var tc = function(e) {
	let t = e.originalEvent;
	return t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, nc = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !1;
	let n = t.getRootNode(), r = e.map.getOwnerDocument().activeElement;
	return n instanceof ShadowRoot ? n.host.contains(r) : t.contains(r);
}, rc = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !0;
	let n = t.getRootNode();
	return !(n instanceof ShadowRoot ? n.host : t).hasAttribute("tabindex") || nc(e);
}, ic = xn, ac = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.button == 0 && !(mr && hr && t.ctrlKey);
}, oc = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && !t.shiftKey;
}, sc = function(e) {
	let t = e.originalEvent;
	return hr ? t.metaKey : t.ctrlKey;
}, cc = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, lc = function(e) {
	let t = e.originalEvent, n = t.target.tagName;
	return n !== "INPUT" && n !== "SELECT" && n !== "TEXTAREA" && !t.target.isContentEditable;
}, uc = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.pointerType == "mouse";
}, dc = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.isPrimary && t.button === 0;
}, fc = class extends Xs {
	constructor(e) {
		e ||= {}, super(e), e.handleDownEvent && (this.handleDownEvent = e.handleDownEvent), e.handleDragEvent && (this.handleDragEvent = e.handleDragEvent), e.handleMoveEvent && (this.handleMoveEvent = e.handleMoveEvent), e.handleUpEvent && (this.handleUpEvent = e.handleUpEvent), e.stopDown && (this.stopDown = e.stopDown), this.handlingDownUpSequence = !1, this.targetPointers = [];
	}
	getPointerCount() {
		return this.targetPointers.length;
	}
	handleDownEvent(e) {
		return !1;
	}
	handleDragEvent(e) {}
	handleEvent(e) {
		if (!e.originalEvent) return !0;
		let t = !1;
		if (this.updateTrackedPointers_(e), this.handlingDownUpSequence) {
			if (e.type == fo.POINTERDRAG) this.handleDragEvent(e), e.originalEvent.preventDefault();
			else if (e.type == fo.POINTERUP) {
				let t = this.handleUpEvent(e);
				this.handlingDownUpSequence = t && this.targetPointers.length > 0;
			}
		} else if (e.type == fo.POINTERDOWN) {
			let n = this.handleDownEvent(e);
			this.handlingDownUpSequence = n, t = this.stopDown(n);
		} else e.type == fo.POINTERMOVE && this.handleMoveEvent(e);
		return !t;
	}
	handleMoveEvent(e) {}
	handleUpEvent(e) {
		return !1;
	}
	stopDown(e) {
		return e;
	}
	updateTrackedPointers_(e) {
		e.activePointers && (this.targetPointers = e.activePointers);
	}
};
function pc(e) {
	let t = e.length, n = 0, r = 0;
	for (let i = 0; i < t; i++) n += e[i].clientX, r += e[i].clientY;
	return {
		clientX: n / t,
		clientY: r / t
	};
}
// node_modules/ol/interaction/DragPan.js
var mc = class extends fc {
	constructor(e) {
		super({ stopDown: sn }), e ||= {}, this.kinetic_ = e.kinetic, this.lastCentroid = null, this.lastPointersCount_, this.panning_ = !1;
		let t = e.condition ? e.condition : ec(oc, dc);
		this.condition_ = e.onFocusOnly ? ec(rc, t) : t, this.noKinetic_ = !1;
	}
	handleDragEvent(e) {
		let t = e.map;
		this.panning_ || (this.panning_ = !0, t.getView().beginInteraction());
		let n = this.targetPointers, r = t.getEventPixel(pc(n));
		if (n.length == this.lastPointersCount_) {
			if (this.kinetic_ && this.kinetic_.update(r[0], r[1]), this.lastCentroid) {
				let t = [this.lastCentroid[0] - r[0], r[1] - this.lastCentroid[1]], n = e.map.getView(), i = n.getResolution();
				i !== void 0 && (rr(t, i), Zn(t, n.getRotation()), n.adjustCenterInternal(t));
			}
		} else this.kinetic_ && this.kinetic_.begin();
		this.lastCentroid = r, this.lastPointersCount_ = n.length, e.originalEvent.preventDefault();
	}
	handleUpEvent(e) {
		let t = e.map, n = t.getView();
		if (this.targetPointers.length === 0) {
			if (!this.noKinetic_ && this.kinetic_ && this.kinetic_.end()) {
				let e = this.kinetic_.getDistance(), r = this.kinetic_.getAngle(), i = n.getCenterInternal();
				if (i) {
					let a = t.getPixelFromCoordinateInternal(i), o = t.getCoordinateFromPixelInternal([a[0] - e * Math.cos(r), a[1] - e * Math.sin(r)]);
					n.animateInternal({
						center: n.getConstrainedCenter(o),
						duration: 500,
						easing: jn
					});
				}
			}
			return this.panning_ && (this.panning_ = !1, n.endInteraction()), !1;
		}
		return this.kinetic_ && this.kinetic_.begin(), this.lastCentroid = null, !0;
	}
	handleDownEvent(e) {
		if (this.targetPointers.length > 0 && this.condition_(e)) {
			let t = e.map.getView();
			return this.lastCentroid = null, t.getAnimating() && t.cancelAnimations(), this.kinetic_ && this.kinetic_.begin(), this.noKinetic_ = this.targetPointers.length > 1, !0;
		}
		return !1;
	}
}, hc = class extends fc {
	constructor(e) {
		e ||= {}, super({ stopDown: sn }), this.condition_ = e.condition ? e.condition : tc, this.lastAngle_ = void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		if (!uc(e)) return;
		let t = e.map, n = t.getView();
		if (n.getConstraints().rotation === Cs) return;
		let r = t.getSize();
		if (!r) return;
		let i = e.pixel, a = Math.atan2(r[1] / 2 - i[1], i[0] - r[0] / 2);
		if (this.lastAngle_ !== void 0) {
			let e = a - this.lastAngle_;
			n.adjustRotationInternal(-e);
		}
		this.lastAngle_ = a;
	}
	handleUpEvent(e) {
		return !uc(e) || (e.map.getView().endInteraction(this.duration_), !1);
	}
	handleDownEvent(e) {
		return uc(e) && ac(e) && this.condition_(e) ? (e.map.getView().beginInteraction(), this.lastAngle_ = void 0, !0) : !1;
	}
}, gc = class extends nn {
	constructor(e) {
		super(), this.geometry_ = null, this.element_ = document.createElement("div"), this.element_.style.position = "absolute", this.element_.style.pointerEvents = "auto", this.element_.className = "ol-box " + e, this.map_ = null, this.startPixel_ = null, this.endPixel_ = null;
	}
	disposeInternal() {
		this.setMap(null);
	}
	render_() {
		let e = this.startPixel_, t = this.endPixel_;
		if (!e || !t) return;
		let n = this.element_.style;
		n.left = Math.min(e[0], t[0]) + "px", n.top = Math.min(e[1], t[1]) + "px", n.width = Math.abs(t[0] - e[0]) + "px", n.height = Math.abs(t[1] - e[1]) + "px";
	}
	setMap(e) {
		if (this.map_) {
			let e = this.map_.getOverlayContainer();
			e && e.removeChild(this.element_);
			let t = this.element_.style;
			t.left = "inherit", t.top = "inherit", t.width = "inherit", t.height = "inherit";
		}
		if (this.map_ = e, this.map_) {
			let e = this.map_.getOverlayContainer();
			e && e.appendChild(this.element_);
		}
	}
	setPixels(e, t) {
		this.startPixel_ = e, this.endPixel_ = t, this.createOrUpdateGeometry(), this.render_();
	}
	createOrUpdateGeometry() {
		if (!this.map_) return;
		let e = this.startPixel_, t = this.endPixel_;
		if (!e || !t) return;
		let n = [
			e,
			[e[0], t[1]],
			t,
			[t[0], e[1]]
		], r = this.map_, i = n.map((e) => r.getCoordinateFromPixelInternal(e)), a = i[0];
		if (!a) return;
		i[4] = a.slice();
		let o = i;
		this.geometry_ ? this.geometry_.setCoordinates([o]) : this.geometry_ = new gs([o]);
	}
	getGeometry() {
		return this.geometry_;
	}
}, _c = {
	BOXSTART: "boxstart",
	BOXDRAG: "boxdrag",
	BOXEND: "boxend",
	BOXCANCEL: "boxcancel"
}, vc = class extends cn {
	constructor(e, t, n) {
		super(e), this.coordinate = t, this.mapBrowserEvent = n;
	}
}, yc = class extends fc {
	constructor(e) {
		super(), this.on, this.once, this.un, e ??= {}, this.box_ = new gc(e.className || "ol-dragbox"), this.minArea_ = e.minArea ?? 64, e.onBoxEnd && (this.onBoxEnd = e.onBoxEnd), this.startPixel_ = null, this.condition_ = e.condition ?? ac, this.boxEndCondition_ = e.boxEndCondition ?? this.defaultBoxEndCondition;
	}
	defaultBoxEndCondition(e, t, n) {
		let r = n[0] - t[0], i = n[1] - t[1];
		return r * r + i * i >= this.minArea_;
	}
	getGeometry() {
		return this.box_.getGeometry();
	}
	handleDragEvent(e) {
		this.startPixel_ && (this.box_.setPixels(this.startPixel_, e.pixel), this.dispatchEvent(new vc(_c.BOXDRAG, e.coordinate, e)));
	}
	handleUpEvent(e) {
		if (!this.startPixel_) return !1;
		let t = this.boxEndCondition_(e, this.startPixel_, e.pixel);
		return t && this.onBoxEnd(e), this.dispatchEvent(new vc(t ? _c.BOXEND : _c.BOXCANCEL, e.coordinate, e)), this.box_.setMap(null), this.startPixel_ = null, !1;
	}
	handleDownEvent(e) {
		return this.condition_(e) ? (this.startPixel_ = e.pixel, this.box_.setMap(e.map), this.box_.setPixels(this.startPixel_, this.startPixel_), this.dispatchEvent(new vc(_c.BOXSTART, e.coordinate, e)), !0) : !1;
	}
	onBoxEnd(e) {}
	setActive(e) {
		e || (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new vc(_c.BOXCANCEL, this.startPixel_, null)), null)), super.setActive(e);
	}
	setMap(e) {
		this.getMap() && (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new vc(_c.BOXCANCEL, this.startPixel_, null)), null)), super.setMap(e);
	}
}, bc = class extends yc {
	constructor(e) {
		e ||= {};
		let t = e.condition ? e.condition : cc;
		super({
			condition: t,
			className: e.className || "ol-dragzoom",
			minArea: e.minArea
		}), this.duration_ = e.duration === void 0 ? 200 : e.duration, this.out_ = e.out !== void 0 && e.out;
	}
	onBoxEnd(e) {
		let t = this.getMap();
		if (!t) return;
		let n = t.getView(), r = this.getGeometry();
		if (this.out_) {
			let e = n.rotatedExtentForGeometry(r), t = n.getResolutionForExtentInternal(e), i = n.getResolution();
			if (t === void 0 || i === void 0) return;
			let a = i / t;
			r = r.clone(), r.scale(a * a);
		}
		n.fitInternal(r, {
			duration: this.duration_,
			easing: jn
		});
	}
}, xc = {
	LEFT: "ArrowLeft",
	UP: "ArrowUp",
	RIGHT: "ArrowRight",
	DOWN: "ArrowDown"
}, Sc = class extends Xs {
	constructor(e) {
		super(), e ||= {}, this.defaultCondition_ = function(e) {
			return oc(e) && lc(e);
		}, this.condition_ = e.condition === void 0 ? this.defaultCondition_ : e.condition, this.duration_ = e.duration === void 0 ? 100 : e.duration, this.pixelDelta_ = e.pixelDelta === void 0 ? 128 : e.pixelDelta;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == W.KEYDOWN) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r == xc.DOWN || r == xc.LEFT || r == xc.RIGHT || r == xc.UP)) {
				let i = e.map.getView(), a = i.getResolution();
				if (a === void 0) return !0;
				let o = a * this.pixelDelta_, s = 0, c = 0;
				r == xc.DOWN ? c = -o : r == xc.LEFT ? s = -o : r == xc.RIGHT ? s = o : c = o;
				let l = [s, c];
				Zn(l, i.getRotation()), Zs(i, l, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, Cc = class extends Xs {
	constructor(e) {
		super(), e ||= {}, this.condition_ = e.condition ? e.condition : function(e) {
			return !sc(e) && lc(e);
		}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 100 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == W.KEYDOWN || e.type == W.KEYPRESS) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r === "+" || r === "-")) {
				let i = e.map, a = r === "+" ? this.delta_ : -this.delta_;
				Qs(i.getView(), a, void 0, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, wc = 40, Tc = 300, Ec = 3, Dc = class extends Xs {
	constructor(e) {
		e ||= {}, super(e), this.totalDelta_ = 0, this.lastDelta_ = 0, this.maxDelta_ = e.maxDelta === void 0 ? 1 : e.maxDelta, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.timeout_ = e.timeout === void 0 ? 80 : e.timeout, this.useAnchor_ = e.useAnchor === void 0 || e.useAnchor, this.constrainResolution_ = e.constrainResolution !== void 0 && e.constrainResolution;
		let t = e.condition ? e.condition : ic;
		this.condition_ = e.onFocusOnly ? ec(rc, t) : t, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_, this.mode_ = void 0, this.trackpadEventGap_ = 400, this.trackpadTimeoutId_, this.deltaPerZoom_ = 300;
	}
	endInteraction_() {
		this.trackpadTimeoutId_ = void 0;
		let e = this.getMap();
		if (!e) return;
		let t = e.getView(), n = this.lastDelta_ ? this.lastDelta_ > 0 ? 1 : -1 : 0;
		t.endInteraction(this.constrainResolution_ || t.getConstrainResolution() ? 100 : void 0, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0);
	}
	handleEvent(e) {
		if (!this.condition_(e) || e.type !== W.WHEEL) return !0;
		let t = e.map, n = e.originalEvent;
		n.preventDefault();
		let r = n.ctrlKey && !e.ctrlKey;
		this.useAnchor_ && (this.lastAnchor_ = e.pixel);
		let i = n.deltaY;
		switch (n.deltaMode) {
			case WheelEvent.DOM_DELTA_LINE:
				i *= wc;
				break;
			case WheelEvent.DOM_DELTA_PAGE: i *= Tc;
		}
		if (i === 0) return !1;
		this.lastDelta_ = i;
		let a = Date.now();
		this.startTime_ === void 0 && (this.startTime_ = a), (!this.mode_ || a - this.startTime_ > this.trackpadEventGap_) && (this.mode_ = Math.abs(i) < 4 ? "trackpad" : "wheel");
		let o = t.getView();
		if (this.mode_ === "trackpad") return this.trackpadTimeoutId_ ? clearTimeout(this.trackpadTimeoutId_) : (o.getAnimating() && o.cancelAnimations(), o.beginInteraction()), this.trackpadTimeoutId_ = setTimeout(this.endInteraction_.bind(this), this.timeout_), r && (i *= Ec), o.adjustZoom(-i / this.deltaPerZoom_, this.lastAnchor_ ? t.getCoordinateFromPixel(this.lastAnchor_) : void 0), this.startTime_ = a, !1;
		this.totalDelta_ += i;
		let s = Math.max(this.timeout_ - (a - this.startTime_), 0);
		return clearTimeout(this.timeoutId_), this.timeoutId_ = setTimeout(this.handleWheelZoom_.bind(this, t), s), !1;
	}
	handleWheelZoom_(e) {
		let t = e.getView();
		t.getAnimating() && t.cancelAnimations();
		let n = -ar(this.totalDelta_, -this.maxDelta_ * this.deltaPerZoom_, this.maxDelta_ * this.deltaPerZoom_) / this.deltaPerZoom_;
		(t.getConstrainResolution() || this.constrainResolution_) && (n = n ? n > 0 ? 1 : -1 : 0), Qs(t, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0, this.duration_), this.mode_ = void 0, this.totalDelta_ = 0, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_ = void 0;
	}
	setMouseAnchor(e) {
		this.useAnchor_ = e, e || (this.lastAnchor_ = null);
	}
}, Oc = class extends fc {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= sn, super(t), this.anchor_ = null, this.lastAngle_ = void 0, this.rotating_ = !1, this.rotationDelta_ = 0, this.threshold_ = e.threshold === void 0 ? .3 : e.threshold, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		let t = 0, n = this.targetPointers[0], r = this.targetPointers[1], i = Math.atan2(r.clientY - n.clientY, r.clientX - n.clientX);
		if (this.lastAngle_ !== void 0) {
			let e = i - this.lastAngle_;
			this.rotationDelta_ += e, !this.rotating_ && Math.abs(this.rotationDelta_) > this.threshold_ && (this.rotating_ = !0), t = e;
		}
		this.lastAngle_ = i;
		let a = e.map, o = a.getView();
		o.getConstraints().rotation !== Cs && (this.anchor_ = a.getCoordinateFromPixelInternal(a.getEventPixel(pc(this.targetPointers))) ?? null, this.rotating_ && (a.render(), o.adjustRotationInternal(t, this.anchor_ ?? void 0)));
	}
	handleUpEvent(e) {
		return this.targetPointers.length < 2 ? (e.map.getView().endInteraction(this.duration_), !1) : !0;
	}
	handleDownEvent(e) {
		if (this.targetPointers.length >= 2) {
			let t = e.map;
			return this.anchor_ = null, this.lastAngle_ = void 0, this.rotating_ = !1, this.rotationDelta_ = 0, this.handlingDownUpSequence || t.getView().beginInteraction(), !0;
		}
		return !1;
	}
}, kc = class extends fc {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= sn, super(t), this.anchor_ = null, this.duration_ = e.duration === void 0 ? 400 : e.duration, this.lastDistance_ = void 0, this.lastScaleDelta_ = 1;
	}
	handleDragEvent(e) {
		let t = 1, n = this.targetPointers[0], r = this.targetPointers[1], i = n.clientX - r.clientX, a = n.clientY - r.clientY, o = Math.sqrt(i * i + a * a);
		this.lastDistance_ !== void 0 && (t = this.lastDistance_ / o), this.lastDistance_ = o;
		let s = e.map, c = s.getView();
		t != 1 && (this.lastScaleDelta_ = t), this.anchor_ = s.getCoordinateFromPixelInternal(s.getEventPixel(pc(this.targetPointers))) ?? null, s.render(), c.adjustResolutionInternal(t, this.anchor_ ?? void 0);
	}
	handleUpEvent(e) {
		if (this.targetPointers.length < 2) {
			let t = e.map.getView(), n = this.lastScaleDelta_ > 1 ? 1 : -1;
			return t.endInteraction(this.duration_, n), !1;
		}
		return !0;
	}
	handleDownEvent(e) {
		if (this.targetPointers.length >= 2) {
			let t = e.map;
			return this.anchor_ = null, this.lastDistance_ = void 0, this.lastScaleDelta_ = 1, this.handlingDownUpSequence || t.getView().beginInteraction(), !0;
		}
		return !1;
	}
};
// node_modules/ol/interaction/defaults.js
function Ac(e) {
	e ||= {};
	let t = new co(), n = new io(-.005, .05, 100);
	return (e.altShiftDragRotate === void 0 || e.altShiftDragRotate) && t.push(new hc()), (e.doubleClickZoom === void 0 || e.doubleClickZoom) && t.push(new $s({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	})), (e.dragPan === void 0 || e.dragPan) && t.push(new mc({
		onFocusOnly: e.onFocusOnly,
		kinetic: n
	})), (e.pinchRotate === void 0 || e.pinchRotate) && t.push(new Oc()), (e.pinchZoom === void 0 || e.pinchZoom) && t.push(new kc({ duration: e.zoomDuration })), (e.keyboard === void 0 || e.keyboard) && (t.push(new Sc()), t.push(new Cc({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	}))), (e.mouseWheelZoom === void 0 || e.mouseWheelZoom) && t.push(new Dc({
		onFocusOnly: e.onFocusOnly,
		duration: e.zoomDuration
	})), (e.shiftDragZoom === void 0 || e.shiftDragZoom) && t.push(new bc({ duration: e.zoomDuration })), t;
}
// node_modules/ol/layer/Property.js
var q = {
	OPACITY: "opacity",
	VISIBLE: "visible",
	EXTENT: "extent",
	Z_INDEX: "zIndex",
	MAX_RESOLUTION: "maxResolution",
	MIN_RESOLUTION: "minResolution",
	MAX_ZOOM: "maxZoom",
	MIN_ZOOM: "minZoom",
	SOURCE: "source",
	MAP: "map"
}, jc = class extends an {
	constructor(e) {
		super(), this.on, this.once, this.un, this.background_ = e.background;
		let t = Object.assign({}, e);
		typeof e.properties == "object" && (delete t.properties, Object.assign(t, e.properties)), t[q.OPACITY] = e.opacity === void 0 ? 1 : e.opacity, Bn(typeof t[q.OPACITY] == "number", "Layer opacity must be a number"), t[q.VISIBLE] = e.visible === void 0 || e.visible, t[q.Z_INDEX] = e.zIndex, t[q.MAX_RESOLUTION] = e.maxResolution === void 0 ? Infinity : e.maxResolution, t[q.MIN_RESOLUTION] = e.minResolution === void 0 ? 0 : e.minResolution, t[q.MIN_ZOOM] = e.minZoom === void 0 ? -Infinity : e.minZoom, t[q.MAX_ZOOM] = e.maxZoom === void 0 ? Infinity : e.maxZoom, this.className_ = t.className === void 0 ? "ol-layer" : t.className, delete t.className, this.setProperties(t), this.state_ = null;
	}
	getBackground() {
		return this.background_;
	}
	getClassName() {
		return this.className_;
	}
	getLayerState(e) {
		let t = this.state_ || {
			layer: this,
			managed: e === void 0 || e
		}, n = this.getZIndex();
		return t.opacity = ar(Math.round(this.getOpacity() * 100) / 100, 0, 1), t.visible = this.getVisible(), t.extent = this.getExtent(), t.zIndex = n === void 0 && !t.managed ? Infinity : n, t.maxResolution = this.getMaxResolution(), t.minResolution = Math.max(this.getMinResolution(), 0), t.minZoom = this.getMinZoom(), t.maxZoom = this.getMaxZoom(), this.state_ = t, t;
	}
	getLayersArray(e) {
		return K();
	}
	getLayerStatesArray(e) {
		return K();
	}
	getExtent() {
		return this.get(q.EXTENT);
	}
	getMaxResolution() {
		return this.get(q.MAX_RESOLUTION);
	}
	getMinResolution() {
		return this.get(q.MIN_RESOLUTION);
	}
	getMinZoom() {
		return this.get(q.MIN_ZOOM);
	}
	getMaxZoom() {
		return this.get(q.MAX_ZOOM);
	}
	getOpacity() {
		return this.get(q.OPACITY);
	}
	getSourceState() {
		return K();
	}
	getVisible() {
		return this.get(q.VISIBLE);
	}
	getZIndex() {
		return this.get(q.Z_INDEX);
	}
	setBackground(e) {
		this.background_ = e, this.changed();
	}
	setExtent(e) {
		this.set(q.EXTENT, e);
	}
	setMaxResolution(e) {
		this.set(q.MAX_RESOLUTION, e);
	}
	setMinResolution(e) {
		this.set(q.MIN_RESOLUTION, e);
	}
	setMaxZoom(e) {
		this.set(q.MAX_ZOOM, e);
	}
	setMinZoom(e) {
		this.set(q.MIN_ZOOM, e);
	}
	setOpacity(e) {
		Bn(typeof e == "number", "Layer opacity must be a number"), this.set(q.OPACITY, e);
	}
	setVisible(e) {
		this.set(q.VISIBLE, e);
	}
	setZIndex(e) {
		this.set(q.Z_INDEX, e);
	}
	disposeInternal() {
		this.state_ &&= (this.state_.layer = null, null), super.disposeInternal();
	}
}, Mc = {
	ADDLAYER: "addlayer",
	REMOVELAYER: "removelayer"
}, Nc = class extends cn {
	constructor(e, t) {
		super(e), this.layer = t;
	}
}, Pc = { LAYERS: "layers" }, Fc = class e extends jc {
	constructor(e) {
		e ||= {};
		let t = Object.assign({}, e);
		delete t.layers;
		let n = e.layers;
		super(t), this.on, this.once, this.un, this.layersListenerKeys_ = [], this.listenerKeys_ = {}, this.addChangeListener(Pc.LAYERS, this.handleLayersChanged_), n ? Array.isArray(n) ? n = new co(n.slice(), { unique: !0 }) : Bn(typeof n.getArray == "function", "Expected `layers` to be an array or a `Collection`") : n = new co(void 0, { unique: !0 }), this.setLayers(n);
	}
	handleLayerChange_() {
		this.changed();
	}
	handleLayersChanged_() {
		this.layersListenerKeys_.forEach(On), this.layersListenerKeys_.length = 0;
		let e = this.getLayers();
		this.layersListenerKeys_.push(H(e, ao.ADD, this.handleLayersAdd_, this), H(e, ao.REMOVE, this.handleLayersRemove_, this));
		for (let e in this.listenerKeys_) this.listenerKeys_[e].forEach(On);
		An(this.listenerKeys_);
		let t = e.getArray();
		for (let e = 0, n = t.length; e < n; e++) {
			let n = t[e];
			this.registerLayerListeners_(n), this.dispatchEvent(new Nc(Mc.ADDLAYER, n));
		}
		this.changed();
	}
	registerLayerListeners_(t) {
		let n = [H(t, gn.PROPERTYCHANGE, this.handleLayerChange_, this), H(t, W.CHANGE, this.handleLayerChange_, this)];
		t instanceof e && n.push(H(t, Mc.ADDLAYER, this.handleLayerGroupAdd_, this), H(t, Mc.REMOVELAYER, this.handleLayerGroupRemove_, this)), this.listenerKeys_[xr(t)] = n;
	}
	handleLayerGroupAdd_(e) {
		this.dispatchEvent(new Nc(Mc.ADDLAYER, e.layer));
	}
	handleLayerGroupRemove_(e) {
		this.dispatchEvent(new Nc(Mc.REMOVELAYER, e.layer));
	}
	handleLayersAdd_(e) {
		let t = e.element;
		this.registerLayerListeners_(t), this.dispatchEvent(new Nc(Mc.ADDLAYER, t)), this.changed();
	}
	handleLayersRemove_(e) {
		let t = e.element, n = xr(t);
		this.listenerKeys_[n].forEach(On), delete this.listenerKeys_[n], this.dispatchEvent(new Nc(Mc.REMOVELAYER, t)), this.changed();
	}
	getLayers() {
		return this.get(Pc.LAYERS);
	}
	setLayers(e) {
		let t = this.getLayers();
		if (t) {
			let e = t.getArray();
			for (let t = 0, n = e.length; t < n; ++t) this.dispatchEvent(new Nc(Mc.REMOVELAYER, e[t]));
		}
		this.set(Pc.LAYERS, e);
	}
	getLayersArray(e) {
		return e = e === void 0 ? [] : e, this.getLayers().forEach(function(t) {
			t.getLayersArray(e);
		}), e;
	}
	getLayerStatesArray(e) {
		let t = e === void 0 ? [] : e, n = t.length;
		this.getLayers().forEach(function(e) {
			e.getLayerStatesArray(t);
		});
		let r = this.getLayerState(), i = r.zIndex;
		!e && r.zIndex === void 0 && (i = 0);
		for (let e = n, a = t.length; e < a; e++) {
			let n = t[e];
			n.opacity *= r.opacity, n.visible = n.visible && r.visible, n.maxResolution = Math.min(n.maxResolution, r.maxResolution), n.minResolution = Math.max(n.minResolution, r.minResolution), n.minZoom = Math.max(n.minZoom, r.minZoom), n.maxZoom = Math.min(n.maxZoom, r.maxZoom), r.extent !== void 0 && (n.extent = n.extent === void 0 ? r.extent : Tr(n.extent, r.extent)), n.zIndex === void 0 && (n.zIndex = i);
		}
		return t;
	}
	getSourceState() {
		return "ready";
	}
}, Ic = {
	PRERENDER: "prerender",
	POSTRENDER: "postrender",
	PRECOMPOSE: "precompose",
	POSTCOMPOSE: "postcompose",
	RENDERCOMPLETE: "rendercomplete"
}, Lc = class extends jc {
	constructor(e) {
		let t = Object.assign({}, e);
		delete t.source, super(t), this.on, this.once, this.un, this.mapPrecomposeKey_ = null, this.mapRenderKey_ = null, this.sourceChangeKey_ = null, this.renderer_ = null, this.sourceReady_ = !1, this.rendered = !1, e.render && (this.render = e.render), e.map && this.setMap(e.map), this.addChangeListener(q.SOURCE, this.handleSourcePropertyChange_);
		let n = e.source ? e.source : null;
		this.setSource(n);
	}
	getLayersArray(e) {
		return e ||= [], e.push(this), e;
	}
	getLayerStatesArray(e) {
		return e ||= [], e.push(this.getLayerState()), e;
	}
	getSource() {
		return this.get(q.SOURCE) || null;
	}
	getRenderSource() {
		return this.getSource();
	}
	getSourceState() {
		let e = this.getSource();
		return e ? e.getState() : "undefined";
	}
	handleSourceChange_() {
		this.changed();
		let e = this.getSource();
		e && !this.sourceReady_ && e.getState() === "ready" && (this.sourceReady_ = !0, this.dispatchEvent("sourceready"));
	}
	handleSourcePropertyChange_() {
		this.sourceChangeKey_ &&= (On(this.sourceChangeKey_), null), this.sourceReady_ = !1;
		let e = this.getSource();
		e && (this.sourceChangeKey_ = H(e, W.CHANGE, this.handleSourceChange_, this), e.getState() === "ready" && (this.sourceReady_ = !0, setTimeout(() => {
			this.dispatchEvent("sourceready");
		}, 0))), this.changed();
	}
	getFeatures(e) {
		return this.renderer_ ? this.renderer_.getFeatures(e) : Promise.resolve([]);
	}
	getData(e) {
		return !this.renderer_ || !this.rendered ? null : this.renderer_.getData(e);
	}
	isVisible(e) {
		let t, n = this.getMapInternal();
		!e && n && (e = n.getView()), t = e instanceof Os ? {
			viewState: e.getState(),
			extent: e.calculateExtent()
		} : e;
		let r = t;
		!r.layerStatesArray && n && (r.layerStatesArray = n.getLayerGroup().getLayerStatesArray());
		let i;
		if (r.layerStatesArray) {
			if (i = r.layerStatesArray.find((e) => e.layer === this), !i) return !1;
		} else i = this.getLayerState();
		let a = this.getExtent();
		return Rc(i, r.viewState) && (!a || wr(a, r.extent));
	}
	getAttributions(e) {
		if (!this.isVisible(e)) return [];
		let t = this.getSource()?.getAttributions();
		if (!t) return [];
		let n = t(e instanceof Os ? e.getViewStateAndExtent() : e);
		return Array.isArray(n) || (n = [n]), n;
	}
	render(e, t) {
		let n = this.getRenderer();
		return n.prepareFrame(e) ? (this.rendered = !0, n.renderFrame(e, t)) : null;
	}
	unrender() {
		this.rendered = !1;
	}
	getDeclutter() {}
	renderDeclutter(e, t) {}
	renderDeferred(e) {
		let t = this.getRenderer();
		t && t.renderDeferred(e);
	}
	setMapInternal(e) {
		e || this.unrender(), this.set(q.MAP, e);
	}
	getMapInternal() {
		return this.get(q.MAP);
	}
	setMap(e) {
		this.mapPrecomposeKey_ &&= (On(this.mapPrecomposeKey_), null), e || this.changed(), this.mapRenderKey_ &&= (On(this.mapRenderKey_), null), e && (this.mapPrecomposeKey_ = H(e, Ic.PRECOMPOSE, this.handlePrecompose_, this), this.mapRenderKey_ = H(this, W.CHANGE, e.render, e), this.changed());
	}
	handlePrecompose_(e) {
		let t = e.frameState?.layerStatesArray;
		if (!t) return;
		let n = this.getLayerState(!1);
		Bn(!t.some((e) => e.layer === n.layer), "A layer can only be added to the map once. Use either `layer.setMap()` or `map.addLayer()`, not both."), t.push(n);
	}
	setSource(e) {
		this.set(q.SOURCE, e);
	}
	getRenderer() {
		return this.renderer_ ||= this.createRenderer(), this.renderer_;
	}
	hasRenderer() {
		return !!this.renderer_;
	}
	createRenderer() {
		return null;
	}
	clearRenderer() {
		this.renderer_ && (this.renderer_.dispose(), delete this.renderer_);
	}
	disposeInternal() {
		this.clearRenderer(), this.setSource(null), super.disposeInternal();
	}
};
function Rc(e, t) {
	if (!e.visible) return !1;
	let n = t.resolution;
	if (n < e.minResolution || n >= e.maxResolution) return !1;
	let r = t.zoom;
	return r > e.minZoom && r <= e.maxZoom;
}
// node_modules/quickselect/index.js
function zc(e, t, n = 0, r = e.length - 1, i = Vc) {
	for (; r > n;) {
		if (r - n > 600) {
			let a = r - n + 1, o = t - n + 1, s = Math.log(a), c = .5 * Math.exp(2 * s / 3), l = .5 * Math.sqrt(s * c * (a - c) / a) * (o - a / 2 < 0 ? -1 : 1);
			zc(e, t, Math.max(n, Math.floor(t - o * c / a + l)), Math.min(r, Math.floor(t + (a - o) * c / a + l)), i);
		}
		let a = e[t], o = n, s = r;
		for (Bc(e, n, t), i(e[r], a) > 0 && Bc(e, n, r); o < s;) {
			for (Bc(e, o, s), o++, s--; i(e[o], a) < 0;) o++;
			for (; i(e[s], a) > 0;) s--;
		}
		i(e[n], a) === 0 ? Bc(e, n, s) : (s++, Bc(e, s, r)), s <= t && (n = s + 1), t <= s && (r = s - 1);
	}
}
function Bc(e, t, n) {
	let r = e[t];
	e[t] = e[n], e[n] = r;
}
function Vc(e, t) {
	return e < t ? -1 : +(e > t);
}
// node_modules/rbush/index.js
var Hc = class {
	constructor(e = 9) {
		this._maxEntries = Math.max(4, e), this._minEntries = Math.max(2, Math.ceil(this._maxEntries * .4)), this.clear();
	}
	all() {
		return this._all(this.data, []);
	}
	search(e) {
		let t = this.data, n = [];
		if (!el(e, t)) return n;
		let r = this.toBBox, i = [];
		for (; t;) {
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = t.leaf ? r(o) : o;
				el(e, s) && (t.leaf ? n.push(o) : $c(e, s) ? this._all(o, n) : i.push(o));
			}
			t = i.pop();
		}
		return n;
	}
	collides(e) {
		let t = this.data;
		if (!el(e, t)) return !1;
		let n = [];
		for (; t;) {
			for (let r = 0; r < t.children.length; r++) {
				let i = t.children[r], a = t.leaf ? this.toBBox(i) : i;
				if (el(e, a)) {
					if (t.leaf || $c(e, a)) return !0;
					n.push(i);
				}
			}
			t = n.pop();
		}
		return !1;
	}
	load(e) {
		if (!(e && e.length)) return this;
		if (e.length < this._minEntries) {
			for (let t = 0; t < e.length; t++) this.insert(e[t]);
			return this;
		}
		let t = this._build(e.slice(), 0, e.length - 1, 0);
		if (!this.data.children.length) this.data = t;
		else if (this.data.height === t.height) this._splitRoot(this.data, t);
		else {
			if (this.data.height < t.height) {
				let e = this.data;
				this.data = t, t = e;
			}
			this._insert(t, this.data.height - t.height - 1, !0);
		}
		return this;
	}
	insert(e) {
		return e && this._insert(e, this.data.height - 1), this;
	}
	clear() {
		return this.data = tl([]), this;
	}
	remove(e, t) {
		if (!e) return this;
		let n = this.data, r = this.toBBox(e), i = [], a = [], o, s, c;
		for (; n || i.length;) {
			if (n || (n = i.pop(), s = i[i.length - 1], o = a.pop(), c = !0), n.leaf) {
				let r = Uc(e, n.children, t);
				if (r !== -1) return n.children.splice(r, 1), i.push(n), this._condense(i), this;
			}
			!c && !n.leaf && $c(n, r) ? (i.push(n), a.push(o), o = 0, s = n, n = n.children[0]) : s ? (o++, n = s.children[o], c = !1) : n = null;
		}
		return this;
	}
	toBBox(e) {
		return e;
	}
	compareMinX(e, t) {
		return e.minX - t.minX;
	}
	compareMinY(e, t) {
		return e.minY - t.minY;
	}
	toJSON() {
		return this.data;
	}
	fromJSON(e) {
		return this.data = e, this;
	}
	_all(e, t) {
		let n = [];
		for (; e;) e.leaf ? t.push(...e.children) : n.push(...e.children), e = n.pop();
		return t;
	}
	_build(e, t, n, r) {
		let i = n - t + 1, a = this._maxEntries, o;
		if (i <= a) return o = tl(e.slice(t, n + 1)), Wc(o, this.toBBox), o;
		r || (r = Math.ceil(Math.log(i) / Math.log(a)), a = Math.ceil(i / a ** (r - 1))), o = tl([]), o.leaf = !1, o.height = r;
		let s = Math.ceil(i / a), c = s * Math.ceil(Math.sqrt(a));
		nl(e, t, n, c, this.compareMinX);
		for (let i = t; i <= n; i += c) {
			let t = Math.min(i + c - 1, n);
			nl(e, i, t, s, this.compareMinY);
			for (let n = i; n <= t; n += s) {
				let i = Math.min(n + s - 1, t);
				o.children.push(this._build(e, n, i, r - 1));
			}
		}
		return Wc(o, this.toBBox), o;
	}
	_chooseSubtree(e, t, n, r) {
		for (; r.push(t), !(t.leaf || r.length - 1 === n);) {
			let n = Infinity, r = Infinity, i;
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = Yc(o), c = Zc(e, o) - s;
				c < r ? (r = c, n = s < n ? s : n, i = o) : c === r && s < n && (n = s, i = o);
			}
			t = i || t.children[0];
		}
		return t;
	}
	_insert(e, t, n) {
		let r = n ? e : this.toBBox(e), i = [], a = this._chooseSubtree(r, this.data, t, i);
		for (a.children.push(e), Kc(a, r); t >= 0 && i[t].children.length > this._maxEntries;) this._split(i, t), t--;
		this._adjustParentBBoxes(r, i, t);
	}
	_split(e, t) {
		let n = e[t], r = n.children.length, i = this._minEntries;
		this._chooseSplitAxis(n, i, r);
		let a = this._chooseSplitIndex(n, i, r), o = tl(n.children.splice(a, n.children.length - a));
		o.height = n.height, o.leaf = n.leaf, Wc(n, this.toBBox), Wc(o, this.toBBox), t ? e[t - 1].children.push(o) : this._splitRoot(n, o);
	}
	_splitRoot(e, t) {
		this.data = tl([e, t]), this.data.height = e.height + 1, this.data.leaf = !1, Wc(this.data, this.toBBox);
	}
	_chooseSplitIndex(e, t, n) {
		let r, i = Infinity, a = Infinity;
		for (let o = t; o <= n - t; o++) {
			let t = Gc(e, 0, o, this.toBBox), s = Gc(e, o, n, this.toBBox), c = Qc(t, s), l = Yc(t) + Yc(s);
			c < i ? (i = c, r = o, a = l < a ? l : a) : c === i && l < a && (a = l, r = o);
		}
		return r || n - t;
	}
	_chooseSplitAxis(e, t, n) {
		let r = e.leaf ? this.compareMinX : qc, i = e.leaf ? this.compareMinY : Jc;
		this._allDistMargin(e, t, n, r) < this._allDistMargin(e, t, n, i) && e.children.sort(r);
	}
	_allDistMargin(e, t, n, r) {
		e.children.sort(r);
		let i = this.toBBox, a = Gc(e, 0, t, i), o = Gc(e, n - t, n, i), s = Xc(a) + Xc(o);
		for (let r = t; r < n - t; r++) {
			let t = e.children[r];
			Kc(a, e.leaf ? i(t) : t), s += Xc(a);
		}
		for (let r = n - t - 1; r >= t; r--) {
			let t = e.children[r];
			Kc(o, e.leaf ? i(t) : t), s += Xc(o);
		}
		return s;
	}
	_adjustParentBBoxes(e, t, n) {
		for (let r = n; r >= 0; r--) Kc(t[r], e);
	}
	_condense(e) {
		for (let t = e.length - 1, n; t >= 0; t--) e[t].children.length === 0 ? t > 0 ? (n = e[t - 1].children, n.splice(n.indexOf(e[t]), 1)) : this.clear() : Wc(e[t], this.toBBox);
	}
};
function Uc(e, t, n) {
	if (!n) return t.indexOf(e);
	for (let r = 0; r < t.length; r++) if (n(e, t[r])) return r;
	return -1;
}
function Wc(e, t) {
	Gc(e, 0, e.children.length, t, e);
}
function Gc(e, t, n, r, i) {
	i ||= tl(null), i.minX = Infinity, i.minY = Infinity, i.maxX = -Infinity, i.maxY = -Infinity;
	for (let a = t; a < n; a++) {
		let t = e.children[a];
		Kc(i, e.leaf ? r(t) : t);
	}
	return i;
}
function Kc(e, t) {
	return e.minX = Math.min(e.minX, t.minX), e.minY = Math.min(e.minY, t.minY), e.maxX = Math.max(e.maxX, t.maxX), e.maxY = Math.max(e.maxY, t.maxY), e;
}
function qc(e, t) {
	return e.minX - t.minX;
}
function Jc(e, t) {
	return e.minY - t.minY;
}
function Yc(e) {
	return (e.maxX - e.minX) * (e.maxY - e.minY);
}
function Xc(e) {
	return e.maxX - e.minX + (e.maxY - e.minY);
}
function Zc(e, t) {
	return (Math.max(t.maxX, e.maxX) - Math.min(t.minX, e.minX)) * (Math.max(t.maxY, e.maxY) - Math.min(t.minY, e.minY));
}
function Qc(e, t) {
	let n = Math.max(e.minX, t.minX), r = Math.max(e.minY, t.minY), i = Math.min(e.maxX, t.maxX), a = Math.min(e.maxY, t.maxY);
	return Math.max(0, i - n) * Math.max(0, a - r);
}
function $c(e, t) {
	return e.minX <= t.minX && e.minY <= t.minY && t.maxX <= e.maxX && t.maxY <= e.maxY;
}
function el(e, t) {
	return t.minX <= e.maxX && t.minY <= e.maxY && t.maxX >= e.minX && t.maxY >= e.minY;
}
function tl(e) {
	return {
		children: e,
		height: 1,
		leaf: !0,
		minX: Infinity,
		minY: Infinity,
		maxX: -Infinity,
		maxY: -Infinity
	};
}
function nl(e, t, n, r, i) {
	let a = [t, n];
	for (; a.length;) {
		if (n = a.pop(), t = a.pop(), n - t <= r) continue;
		let o = t + Math.ceil((n - t) / r / 2) * r;
		zc(e, o, t, n, i), a.push(t, o, o, n);
	}
}
// node_modules/ol/color.js
var rl = [
	NaN,
	NaN,
	NaN,
	0
], il;
function al() {
	return il ||= Qn(1, 1, void 0, {
		willReadFrequently: !0,
		desynchronized: !0
	}), il;
}
var ol = /^rgba?\(\s*(\d+%?)\s+(\d+%?)\s+(\d+%?)(?:\s*\/\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, sl = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, cl = /^rgba?\(\s*(\d+%)\s*,\s*(\d+%)\s*,\s*(\d+%)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, ll = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
function ul(e, t) {
	return e.endsWith("%") ? Number(e.substring(0, e.length - 1)) / t : Number(e);
}
function dl(e) {
	throw Error("failed to parse \"" + e + "\" as color");
}
function fl(e) {
	if (e.toLowerCase().startsWith("rgb")) {
		let t = e.match(sl) || e.match(ol) || e.match(cl);
		if (t) {
			let e = t[4], n = 100 / 255;
			return [
				ar(ul(t[1], n) + .5 | 0, 0, 255),
				ar(ul(t[2], n) + .5 | 0, 0, 255),
				ar(ul(t[3], n) + .5 | 0, 0, 255),
				e === void 0 ? 1 : ar(ul(e, 100), 0, 1)
			];
		}
		dl(e);
	}
	if (e.startsWith("#")) {
		if (ll.test(e)) {
			let t = e.substring(1), n = t.length <= 4 ? 1 : 2, r = [
				0,
				0,
				0,
				255
			];
			for (let e = 0, i = t.length; e < i; e += n) {
				let i = parseInt(t.substring(e, e + n), 16);
				n === 1 && (i += i << 4), r[e / n] = i;
			}
			return r[3] /= 255, r;
		}
		dl(e);
	}
	let t = al();
	t.fillStyle = "#abcdef";
	let n = t.fillStyle;
	t.fillStyle = e, t.fillStyle === n && (t.fillStyle = "#fedcba", n = t.fillStyle, t.fillStyle = e, t.fillStyle === n && dl(e));
	let r = t.fillStyle;
	if (r.startsWith("#") || r.startsWith("rgba")) return fl(r);
	t.clearRect(0, 0, 1, 1), t.fillRect(0, 0, 1, 1);
	let i = Array.from(t.getImageData(0, 0, 1, 1).data);
	return i[3] = Xn(i[3] / 255, 3), i;
}
function pl(e) {
	return typeof e == "string" ? e : El(e);
}
var ml = 1024, hl = {}, gl = 0;
function _l(e) {
	if (e.length === 4) return e;
	let t = e.slice();
	return t[3] = 1, t;
}
function vl(e) {
	return e > .0031308 ? e ** (1 / 2.4) * 269.025 - 14.025 : e * 3294.6;
}
function yl(e) {
	return e > .2068965 ? e ** 3 : (e - 4 / 29) * (108 / 841);
}
function bl(e) {
	return e > 10.314724 ? ((e + 14.025) / 269.025) ** 2.4 : e / 3294.6;
}
function xl(e) {
	return e > .0088564 ? e ** (1 / 3) : e / (108 / 841) + 4 / 29;
}
function Sl(e) {
	let t = bl(e[0]), n = bl(e[1]), r = bl(e[2]), i = xl(t * .222488403 + n * .716873169 + r * .06060791), a = 500 * (xl(t * .452247074 + n * .399439023 + r * .148375274) - i), o = 200 * (i - xl(t * .016863605 + n * .117638439 + r * .865350722)), s = 180 / Math.PI * Math.atan2(o, a);
	return [
		116 * i - 16,
		Math.sqrt(a * a + o * o),
		s < 0 ? s + 360 : s,
		e[3]
	];
}
function Cl(e) {
	let t = (e[0] + 16) / 116, n = e[1], r = e[2] * Math.PI / 180, i = yl(t), a = yl(t + n / 500 * Math.cos(r)), o = yl(t - n / 200 * Math.sin(r)), s = vl(a * 3.021973625 - i * 1.617392459 - o * .404875592), c = vl(a * -.943766287 + i * 1.916279586 + o * .027607165), l = vl(a * .069407491 - i * .22898585 + o * 1.159737864);
	return [
		ar(s + .5 | 0, 0, 255),
		ar(c + .5 | 0, 0, 255),
		ar(l + .5 | 0, 0, 255),
		e[3]
	];
}
function wl(e) {
	if (e === "none") return rl;
	if (hl.hasOwnProperty(e)) return hl[e];
	if (gl >= ml) {
		let e = 0;
		for (let t in hl) e++ & 3 || (delete hl[t], --gl);
	}
	let t = fl(e);
	t.length !== 4 && dl(e);
	for (let n of t) isNaN(n) && dl(e);
	return hl[e] = t, ++gl, t;
}
function Tl(e) {
	return Array.isArray(e) ? e : wl(e);
}
function El(e) {
	let t = e[0];
	t != (t | 0) && (t = t + .5 | 0);
	let n = e[1];
	n != (n | 0) && (n = n + .5 | 0);
	let r = e[2];
	r != (r | 0) && (r = r + .5 | 0);
	let i = e[3] === void 0 ? 1 : Math.round(e[3] * 1e3) / 1e3;
	return "rgba(" + t + "," + n + "," + r + "," + i + ")";
}
// node_modules/ol/expr/expression.js
var Dl = 0, Ol = 1 << Dl++, J = 1 << Dl++, kl = 1 << Dl++, Al = 1 << Dl++, jl = 1 << Dl++, Ml = 1 << Dl++, Nl = 2 ** Dl - 1, Pl = {
	[Ol]: "boolean",
	[J]: "number",
	[kl]: "string",
	[Al]: "color",
	[jl]: "number[]",
	[Ml]: "size"
}, Fl = Object.keys(Pl).map(Number).sort(vn);
function Il(e) {
	return e in Pl;
}
function Ll(e) {
	let t = [];
	for (let n of Fl) Rl(e, n) && t.push(Pl[n]);
	return t.length === 0 ? "untyped" : t.length < 3 ? t.join(" or ") : t.slice(0, -1).join(", ") + ", or " + t[t.length - 1];
}
function Rl(e, t) {
	return (e & t) === t;
}
function zl(e, t) {
	return !!(e & t);
}
function Bl(e, t) {
	return e === t;
}
function Vl(e) {
	return e instanceof Error ? e.message : String(e);
}
var Hl = class {
	constructor(e, t) {
		if (!Il(e)) throw Error(`literal expressions must have a specific type, got ${Ll(e)}`);
		this.type = e, this.value = t;
	}
}, Ul = class {
	constructor(e, t, ...n) {
		this.type = e, this.operator = t, this.args = n;
	}
};
function Wl(e) {
	return {
		variables: /* @__PURE__ */ new Map(),
		properties: /* @__PURE__ */ new Map(),
		featureId: !1,
		geometryType: !1,
		mCoordinate: !1,
		mapState: !1,
		inputVariables: e
	};
}
function Gl(e, t, n) {
	switch (typeof e) {
		case "boolean":
			if (Bl(t, kl)) return new Hl(kl, e ? "true" : "false");
			if (!Rl(t, Ol)) throw Error(`got a boolean, but expected ${Ll(t)}`);
			return new Hl(Ol, e);
		case "number":
			if (Bl(t, Ml)) return new Hl(Ml, Pn(e));
			if (Bl(t, Ol)) return new Hl(Ol, !!e);
			if (Bl(t, kl)) return new Hl(kl, e.toString());
			if (!Rl(t, J)) throw Error(`got a number, but expected ${Ll(t)}`);
			return new Hl(J, e);
		case "string":
			if (Bl(t, Al)) return new Hl(Al, wl(e));
			if (Bl(t, Ol)) return new Hl(Ol, !!e);
			if (!Rl(t, kl)) throw Error(`got a string, but expected ${Ll(t)}`);
			return new Hl(kl, e);
	}
	if (!Array.isArray(e)) throw Error("expression must be an array or a primitive value");
	if (e.length === 0) throw Error("empty expression");
	if (typeof e[0] == "string") return uu(e, t, n);
	for (let t of e) if (typeof t != "number") throw Error("expected an array of numbers");
	if (Bl(t, Ml)) {
		if (e.length !== 2) throw Error(`expected an array of two values for a size, got ${e.length}`);
		return new Hl(Ml, e);
	}
	if (Bl(t, Al)) {
		if (e.length === 3) return new Hl(Al, [...e, 1]);
		if (e.length === 4) return new Hl(Al, e);
		throw Error(`expected an array of 3 or 4 values for a color, got ${e.length}`);
	}
	if (!Rl(t, jl)) throw Error(`got an array of numbers, but expected ${Ll(t)}`);
	return new Hl(jl, e);
}
var Y = {
	Get: "get",
	Var: "var",
	Concat: "concat",
	GeometryType: "geometry-type",
	LineMetric: "line-metric",
	Any: "any",
	All: "all",
	Not: "!",
	Resolution: "resolution",
	Zoom: "zoom",
	Time: "time",
	Equal: "==",
	NotEqual: "!=",
	GreaterThan: ">",
	GreaterThanOrEqualTo: ">=",
	LessThan: "<",
	LessThanOrEqualTo: "<=",
	Multiply: "*",
	Divide: "/",
	Add: "+",
	Subtract: "-",
	Clamp: "clamp",
	Mod: "%",
	Pow: "^",
	Abs: "abs",
	Floor: "floor",
	Ceil: "ceil",
	Round: "round",
	Sin: "sin",
	Cos: "cos",
	Atan: "atan",
	Sqrt: "sqrt",
	Match: "match",
	Between: "between",
	Interpolate: "interpolate",
	InterpolateHcl: "interpolate-hcl",
	Coalesce: "coalesce",
	Case: "case",
	In: "in",
	Number: "number",
	String: "string",
	Array: "array",
	Color: "color",
	Id: "id",
	Band: "band",
	Palette: "palette",
	ToString: "to-string",
	Has: "has"
}, Kl = {
	[Y.Get]: Q(X(1, Infinity), ql),
	[Y.Var]: Jl(),
	[Y.Has]: Q(X(1, Infinity), ql),
	[Y.Id]: Q(Yl, $l),
	[Y.Concat]: Q(X(2, Infinity), Z(kl)),
	[Y.GeometryType]: Q(Xl, $l),
	[Y.LineMetric]: Q(Zl, $l),
	[Y.Resolution]: Q(Ql, $l),
	[Y.Zoom]: Q(Ql, $l),
	[Y.Time]: Q(Ql, $l),
	[Y.Any]: Q(X(2, Infinity), Z(Ol)),
	[Y.All]: Q(X(2, Infinity), Z(Ol)),
	[Y.Not]: Q(X(1, 1), Z(Ol)),
	[Y.Equal]: Q(X(2, 2), tu()),
	[Y.NotEqual]: Q(X(2, 2), tu()),
	[Y.GreaterThan]: Q(X(2, 2), Z(J)),
	[Y.GreaterThanOrEqualTo]: Q(X(2, 2), Z(J)),
	[Y.LessThan]: Q(X(2, 2), Z(J)),
	[Y.LessThanOrEqualTo]: Q(X(2, 2), Z(J)),
	[Y.Multiply]: Q(X(2, Infinity), eu),
	[Y.Coalesce]: Q(X(2, Infinity), eu),
	[Y.Divide]: Q(X(2, 2), Z(J)),
	[Y.Add]: Q(X(2, Infinity), Z(J)),
	[Y.Subtract]: Q(X(2, 2), Z(J)),
	[Y.Clamp]: Q(X(3, 3), Z(J)),
	[Y.Mod]: Q(X(2, 2), Z(J)),
	[Y.Pow]: Q(X(2, 2), Z(J)),
	[Y.Abs]: Q(X(1, 1), Z(J)),
	[Y.Floor]: Q(X(1, 1), Z(J)),
	[Y.Ceil]: Q(X(1, 1), Z(J)),
	[Y.Round]: Q(X(1, 1), Z(J)),
	[Y.Sin]: Q(X(1, 1), Z(J)),
	[Y.Cos]: Q(X(1, 1), Z(J)),
	[Y.Atan]: Q(X(1, 2), Z(J)),
	[Y.Sqrt]: Q(X(1, 1), Z(J)),
	[Y.Match]: Q(X(4, Infinity), ru, iu),
	[Y.Between]: Q(X(3, 3), Z(J)),
	[Y.Interpolate]: Q(X(6, Infinity), ru, ou),
	[Y.InterpolateHcl]: Q(X(6, Infinity), ru, au, ou),
	[Y.Case]: Q(X(3, Infinity), nu, su),
	[Y.In]: Q(X(2, 2), cu),
	[Y.Number]: Q(X(1, Infinity), Z(Nl)),
	[Y.String]: Q(X(1, Infinity), Z(Nl)),
	[Y.Array]: Q(X(1, Infinity), Z(J)),
	[Y.Color]: Q(X(1, 4), Z(J)),
	[Y.Band]: Q(X(1, 3), Z(J)),
	[Y.Palette]: Q(X(2, 2), lu),
	[Y.ToString]: Q(X(1, 1), Z(Ol | J | kl | Al))
};
function ql(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = e[a + 1];
		switch (typeof r) {
			case "number":
				i[a] = new Hl(J, r);
				break;
			case "string":
				i[a] = new Hl(kl, r);
				break;
			default: throw Error(`expected a string key or numeric array index for a get operation, got ${r}`);
		}
		a === 0 && n.properties.set(String(r), t);
	}
	return i;
}
function Jl() {
	return function(e, t, n) {
		let r = e[1];
		if (typeof r != "string") throw Error("expected a string argument for var operation");
		let i = t, a = n.inputVariables?.[r];
		if (a !== void 0) {
			let e = Gl(a, Nl, n);
			if (!(e instanceof Hl)) throw Error(`style variables should only be literal values (no expressions!), variable name: ${r}`);
			let o = e.type;
			if (typeof a == "string" && zl(i, Al) && !zl(i, kl) ? o = Al : Array.isArray(a) && a.length === 2 && zl(i, Ml) && !zl(i, jl) && (o = Ml), i &= o, i === 0) throw Error(`the type expected from the var operator (${Ll(t)}) did not have any overlap with the type of the corresponding style variables (${Ll(o)}), variable name: ${r}`);
		}
		if (n.variables.has(r)) {
			let e = n.variables.get(r);
			if (i &= e, i === 0) throw Error(`a new type expected from the var operator (${Ll(t)}) did not have any overlap with the previous type expected for it (${Ll(e)}), variable name: ${r}`);
		}
		return n.variables.set(r, i), new Ul(i, "var", new Hl(kl, r));
	};
}
function Yl(e, t, n) {
	n.featureId = !0;
}
function Xl(e, t, n) {
	n.geometryType = !0;
}
function Zl(e, t, n) {
	n.mCoordinate = !0;
}
function Ql(e, t, n) {
	n.mapState = !0;
}
function $l(e, t, n) {
	let r = e[0];
	if (e.length !== 1) throw Error(`expected no arguments for ${r} operation`);
	return [];
}
function X(e, t) {
	return function(n, r, i) {
		let a = n[0], o = n.length - 1;
		if (e === t) {
			if (o !== e) throw Error(`expected ${e} argument${e === 1 ? "" : "s"} for ${a}, got ${o}`);
		} else if (o < e || o > t) {
			let n = t === Infinity ? `${e} or more` : `${e} to ${t}`;
			throw Error(`expected ${n} arguments for ${a}, got ${o}`);
		}
	};
}
function eu(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = Gl(e[a + 1], t, n);
		i[a] = r;
	}
	return i;
}
function Z(e) {
	return function(t, n, r) {
		let i = t.length - 1, a = Array(i);
		for (let n = 0; n < i; ++n) {
			let i = Gl(t[n + 1], e, r);
			a[n] = i;
		}
		return a;
	};
}
function tu() {
	return function(e, t, n) {
		let r = e[0], i = e.length - 1, a = Array(i), o = Nl;
		for (let t = 0; t < i; ++t) {
			let r = Gl(e[t + 1], o, n);
			o &= r.type;
		}
		if (o === 0) throw Error(`no common type was found among the arguments of ${r}`);
		for (let t = 0; t < i; ++t) {
			let r = Gl(e[t + 1], o, n);
			a[t] = r;
		}
		return a;
	};
}
function nu(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 0) throw Error(`expected an odd number of arguments for ${r}, got ${i} instead`);
}
function ru(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 1) throw Error(`expected an even number of arguments for operation ${r}, got ${i} instead`);
}
function iu(e, t, n) {
	let r = e.length - 1, i = Gl(e[e.length - 1], t, n), a = kl | J | Ol, o = Array(r - 2);
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = Gl(e[t + 2], a, n);
			a &= r.type;
		} catch (e) {
			let n = Vl(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		if (a === 0) throw Error("no common type was found among the arguments of match expression");
	}
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = Gl(e[t + 2], a, n);
			o[t] = r;
		} catch (e) {
			let n = Vl(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		try {
			let r = Gl(e[t + 3], i.type, n);
			o[t + 1] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 2} of match expression: ${Vl(e)}`);
		}
	}
	return [
		Gl(e[1], a, n),
		...o,
		i
	];
}
function au(e, t, n) {
	if (!Rl(t, Al)) throw Error(`the ${e[0]} operator can only return a color, got ${Ll(t)}`);
}
function ou(e, t, n) {
	let r = e[1], i;
	switch (r[0]) {
		case "linear":
			i = 1;
			break;
		case "exponential":
			let e = r[1];
			if (typeof e != "number" || e <= 0) throw Error(`expected a number base for exponential interpolation, got ${JSON.stringify(e)} instead`);
			i = e;
			break;
		default: throw Error(`invalid interpolation type: ${JSON.stringify(r)}`);
	}
	let a = new Hl(J, i), o;
	try {
		o = Gl(e[2], J, n);
	} catch (e) {
		throw Error(`failed to parse argument 1 in interpolate expression: ${Vl(e)}`);
	}
	let s = Array(e.length - 3);
	for (let r = 0; r < s.length; r += 2) {
		try {
			let t = Gl(e[r + 3], J, n);
			s[r] = t;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 2} for interpolate expression: ${Vl(e)}`);
		}
		try {
			let i = Gl(e[r + 4], t, n);
			s[r + 1] = i;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 3} for interpolate expression: ${Vl(e)}`);
		}
	}
	return [
		a,
		o,
		...s
	];
}
function su(e, t, n) {
	let r = Gl(e[e.length - 1], t, n), i = Array(e.length - 1);
	for (let t = 0; t < i.length - 1; t += 2) {
		try {
			let r = Gl(e[t + 1], Ol, n);
			i[t] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t} of case expression: ${Vl(e)}`);
		}
		try {
			let a = Gl(e[t + 2], r.type, n);
			i[t + 1] = a;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 1} of case expression: ${Vl(e)}`);
		}
	}
	return i[i.length - 1] = r, i;
}
function cu(e, t, n) {
	let r = e[2];
	if (!Array.isArray(r)) throw Error("the second argument for the \"in\" operator must be an array");
	let i;
	if (r[0] === "literal") {
		if (r = r[1], !Array.isArray(r)) throw Error("failed to parse \"in\" expression: the literal operator must be followed by an array");
	} else if (typeof r[0] == "string") throw Error("for the \"in\" operator, a string array should be wrapped in a \"literal\" operator to disambiguate from expressions");
	i = typeof r[0] == "string" ? kl : J;
	let a = Array(r.length);
	for (let e = 0; e < a.length; e++) try {
		let t = Gl(r[e], i, n);
		a[e] = t;
	} catch (t) {
		throw Error(`failed to parse haystack item ${e} for "in" expression: ${Vl(t)}`);
	}
	return [Gl(e[1], i, n), ...a];
}
function lu(e, t, n) {
	let r;
	try {
		r = Gl(e[1], J, n);
	} catch (e) {
		throw Error(`failed to parse first argument in palette expression: ${Vl(e)}`);
	}
	let i = e[2];
	if (!Array.isArray(i)) throw Error("the second argument of palette must be an array");
	let a = Array(i.length);
	for (let e = 0; e < a.length; e++) {
		let t;
		try {
			t = Gl(i[e], Al, n);
		} catch (t) {
			throw Error(`failed to parse color at index ${e} in palette expression: ${Vl(t)}`);
		}
		if (!(t instanceof Hl)) throw Error(`the palette color at index ${e} must be a literal value`);
		a[e] = t;
	}
	return [r, ...a];
}
function Q(...e) {
	return function(t, n, r) {
		let i = t[0], a = [];
		for (let i = 0; i < e.length; i++) {
			let o = e[i](t, n, r);
			if (i == e.length - 1) {
				if (!o) throw Error("expected last argument validator to return the parsed args");
				a = o;
			}
		}
		return new Ul(n, i, ...a);
	};
}
function uu(e, t, n) {
	let r = e[0], i = Kl[r];
	if (!i) throw Error(`unknown operator: ${r}`);
	return i(e, t, n);
}
function du(e) {
	if (!e) return "";
	let t = e.getType();
	switch (t) {
		case "Point":
		case "LineString":
		case "Polygon": return t;
		case "MultiPoint":
		case "MultiLineString":
		case "MultiPolygon": return t.substring(5);
		case "Circle": return "Polygon";
		case "GeometryCollection": return du(e.getGeometries()[0]);
		default: return "";
	}
}
// node_modules/ol/expr/cpu.js
function fu() {
	return {
		variables: {},
		properties: {},
		resolution: NaN,
		featureId: null,
		geometryType: ""
	};
}
function pu(e, t, n) {
	return mu(Gl(e, t, n), n);
}
function mu(e, t) {
	if (e instanceof Hl) {
		if (e.type === Al && typeof e.value == "string") {
			let t = wl(e.value);
			return function() {
				return t;
			};
		}
		return function() {
			return e.value;
		};
	}
	let n = e.operator;
	switch (n) {
		case Y.Number:
		case Y.String:
		case Y.Coalesce: return _u(e, t);
		case Y.Get:
		case Y.Var:
		case Y.Has: return vu(e, t);
		case Y.Id: return (e) => e.featureId ?? "";
		case Y.GeometryType: return (e) => e.geometryType;
		case Y.Concat: {
			let n = e.args.map((e) => mu(e, t));
			return (e) => "".concat(...n.map((t) => (t(e) ?? "").toString()));
		}
		case Y.Resolution: return (e) => e.resolution;
		case Y.Any:
		case Y.All:
		case Y.Between:
		case Y.In:
		case Y.Not: return bu(e, t);
		case Y.Equal:
		case Y.NotEqual:
		case Y.LessThan:
		case Y.LessThanOrEqualTo:
		case Y.GreaterThan:
		case Y.GreaterThanOrEqualTo: return yu(e, t);
		case Y.Multiply:
		case Y.Divide:
		case Y.Add:
		case Y.Subtract:
		case Y.Clamp:
		case Y.Mod:
		case Y.Pow:
		case Y.Abs:
		case Y.Floor:
		case Y.Ceil:
		case Y.Round:
		case Y.Sin:
		case Y.Cos:
		case Y.Atan:
		case Y.Sqrt: return xu(e, t);
		case Y.Case: return Su(e, t);
		case Y.Match: return Cu(e, t);
		case Y.Interpolate:
		case Y.InterpolateHcl: return wu(e, t);
		case Y.ToString: return Tu(e, t);
		case Y.Array: return hu(e, t);
		case Y.Color: return gu(e, t);
		default: throw Error(`Unsupported operator ${n}`);
	}
}
function hu(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = mu(e.args[i], t);
	if (e.type === Al && (n === 3 || n === 4)) {
		let e = n === 4 ? r[3] : null;
		return (t) => [
			r[0](t) * 255,
			r[1](t) * 255,
			r[2](t) * 255,
			e ? e(t) : 1
		];
	}
	return (e) => {
		let t = Array(n);
		for (let i = 0; i < n; ++i) t[i] = r[i](e);
		return t;
	};
}
function gu(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = mu(e.args[i], t);
	if (n < 3) {
		let e = n === 2 ? r[1] : null;
		return (t) => {
			let n = r[0](t);
			return [
				n,
				n,
				n,
				e ? e(t) : 1
			];
		};
	}
	let i = n === 4 ? r[3] : null;
	return (e) => [
		r[0](e),
		r[1](e),
		r[2](e),
		i ? i(e) : 1
	];
}
function _u(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = mu(e.args[n], t);
	switch (n) {
		case Y.Coalesce: return (e) => {
			for (let t = 0; t < r; ++t) {
				let n = i[t](e);
				if (n != null) return n;
			}
			throw Error("Expected one of the values to be non-null");
		};
		case Y.Number:
		case Y.String: return (e) => {
			for (let t = 0; t < r; ++t) {
				let r = i[t](e);
				if (typeof r === n) return r;
			}
			throw Error(`Expected one of the values to be a ${n}`);
		};
		default: throw Error(`Unsupported assertion operator ${n}`);
	}
}
function vu(e, t) {
	let n = e.args[0].value;
	switch (e.operator) {
		case Y.Get: return (t) => {
			let r = e.args, i = t.properties[n];
			for (let e = 1, t = r.length; e < t; ++e) {
				let t = r[e].value;
				i = i[t];
			}
			return i;
		};
		case Y.Var: return (e) => e.variables[n];
		case Y.Has: return (t) => {
			let r = e.args;
			if (!(n in t.properties)) return !1;
			let i = t.properties[n];
			for (let e = 1, t = r.length; e < t; ++e) {
				let t = r[e].value;
				if (!i || !Object.hasOwn(i, t)) return !1;
				i = i[t];
			}
			return !0;
		};
		default: throw Error(`Unsupported accessor operator ${e.operator}`);
	}
}
function yu(e, t) {
	let n = e.operator, r = mu(e.args[0], t), i = mu(e.args[1], t);
	switch (n) {
		case Y.Equal: return (e) => r(e) === i(e);
		case Y.NotEqual: return (e) => r(e) !== i(e);
		case Y.LessThan: return (e) => r(e) < i(e);
		case Y.LessThanOrEqualTo: return (e) => r(e) <= i(e);
		case Y.GreaterThan: return (e) => r(e) > i(e);
		case Y.GreaterThanOrEqualTo: return (e) => r(e) >= i(e);
		default: throw Error(`Unsupported comparison operator ${n}`);
	}
}
function bu(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = mu(e.args[n], t);
	switch (n) {
		case Y.Any: return (e) => {
			for (let t = 0; t < r; ++t) if (i[t](e)) return !0;
			return !1;
		};
		case Y.All: return (e) => {
			for (let t = 0; t < r; ++t) if (!i[t](e)) return !1;
			return !0;
		};
		case Y.Between: return (e) => {
			let t = i[0](e), n = i[1](e), r = i[2](e);
			return t >= n && t <= r;
		};
		case Y.In: return (e) => {
			let t = i[0](e);
			for (let n = 1; n < r; ++n) if (t === i[n](e)) return !0;
			return !1;
		};
		case Y.Not: return (e) => !i[0](e);
		default: throw Error(`Unsupported logical operator ${n}`);
	}
}
function xu(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = mu(e.args[n], t);
	switch (n) {
		case Y.Multiply: return (e) => {
			let t = 1;
			for (let n = 0; n < r; ++n) t *= i[n](e);
			return t;
		};
		case Y.Divide: return (e) => i[0](e) / i[1](e);
		case Y.Add: return (e) => {
			let t = 0;
			for (let n = 0; n < r; ++n) t += i[n](e);
			return t;
		};
		case Y.Subtract: return (e) => i[0](e) - i[1](e);
		case Y.Clamp: return (e) => {
			let t = i[0](e), n = i[1](e);
			if (t < n) return n;
			let r = i[2](e);
			return t > r ? r : t;
		};
		case Y.Mod: return (e) => i[0](e) % i[1](e);
		case Y.Pow: return (e) => i[0](e) ** +i[1](e);
		case Y.Abs: return (e) => Math.abs(i[0](e));
		case Y.Floor: return (e) => Math.floor(i[0](e));
		case Y.Ceil: return (e) => Math.ceil(i[0](e));
		case Y.Round: return (e) => Math.round(i[0](e));
		case Y.Sin: return (e) => Math.sin(i[0](e));
		case Y.Cos: return (e) => Math.cos(i[0](e));
		case Y.Atan: return r === 2 ? (e) => Math.atan2(i[0](e), i[1](e)) : (e) => Math.atan(i[0](e));
		case Y.Sqrt: return (e) => Math.sqrt(i[0](e));
		default: throw Error(`Unsupported numeric operator ${n}`);
	}
}
function Su(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = mu(e.args[i], t);
	return (e) => {
		for (let t = 0; t < n - 1; t += 2) if (r[t](e)) return r[t + 1](e);
		return r[n - 1](e);
	};
}
function Cu(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = mu(e.args[i], t);
	return (e) => {
		let t = r[0](e);
		for (let i = 1; i < n - 1; i += 2) if (t === r[i](e)) return r[i + 1](e);
		return r[n - 1](e);
	};
}
function wu(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = mu(e.args[i], t);
	let i = e.operator === Y.InterpolateHcl ? Ou : Du;
	return (e) => {
		let t = r[0](e), a = r[1](e), o, s;
		for (let c = 2; c < n; c += 2) {
			let n = r[c](e), l = r[c + 1](e), u = Array.isArray(l);
			if (u && (l = _l(l)), n >= a) return c === 2 ? l : u ? i(t, a, o, s, n, l) : Eu(t, a, o, s, n, l);
			o = n, s = l;
		}
		return s;
	};
}
function Tu(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = mu(e.args[n], t);
	switch (n) {
		case Y.ToString: return (t) => {
			let n = i[0](t);
			return e.args[0].type === Al ? El(n) : n.toString();
		};
		default: throw Error(`Unsupported convert operator ${n}`);
	}
}
function Eu(e, t, n, r, i, a) {
	let o = i - n;
	if (o === 0) return r;
	let s = t - n;
	return r + (e === 1 ? s / o : (e ** +s - 1) / (e ** +o - 1)) * (a - r);
}
function Du(e, t, n, r, i, a) {
	return i - n === 0 ? r : [
		Eu(e, t, n, r[0], i, a[0]),
		Eu(e, t, n, r[1], i, a[1]),
		Eu(e, t, n, r[2], i, a[2]),
		Eu(e, t, n, r[3], i, a[3])
	];
}
function Ou(e, t, n, r, i, a) {
	if (i - n === 0) return r;
	let o = Sl(r), s = Sl(a), c = s[2] - o[2];
	return c > 180 ? c -= 360 : c < -180 && (c += 360), Cl([
		Eu(e, t, n, o[0], i, s[0]),
		Eu(e, t, n, o[1], i, s[1]),
		o[2] + Eu(e, t, n, 0, i, c),
		Eu(e, t, n, r[3], i, a[3])
	]);
}
// node_modules/ol/ImageState.js
var $ = {
	IDLE: 0,
	LOADING: 1,
	LOADED: 2,
	ERROR: 3,
	EMPTY: 4
}, ku = class {
	constructor() {
		this.cache_ = {}, this.patternCache_ = {}, this.cacheSize_ = 0, this.maxCacheSize_ = 1024;
	}
	clear() {
		this.cache_ = {}, this.patternCache_ = {}, this.cacheSize_ = 0;
	}
	canExpireCache() {
		return this.cacheSize_ > this.maxCacheSize_;
	}
	expire() {
		if (this.canExpireCache()) {
			let e = 0;
			for (let t in this.cache_) {
				let n = this.cache_[t];
				!(e++ & 3) && !n.hasListener() && (delete this.cache_[t], delete this.patternCache_[t], --this.cacheSize_);
			}
		}
	}
	get(e, t) {
		let n = Au(e, t);
		return n in this.cache_ ? this.cache_[n] : null;
	}
	getPattern(e, t) {
		let n = Au(e, t);
		return n in this.patternCache_ ? this.patternCache_[n] : null;
	}
	set(e, t, n, r) {
		let i = Au(e, t), a = i in this.cache_;
		if (n && (this.cache_[i] = n), r && n) {
			if (n.getImageState() === $.IDLE && n.load(), n.getImageState() === $.LOADING) n.ready().then(() => {
				let e = In().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			});
			else {
				let e = In().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			}
		}
		a || ++this.cacheSize_;
	}
	setSize(e) {
		this.maxCacheSize_ = e, this.expire();
	}
};
function Au(e, t) {
	let n = t ? Tl(t) : "null";
	return e + ":" + n;
}
var ju = new ku(), Mu = null, Nu = class extends En {
	constructor(e, t, n, r, i) {
		super(), this.hitDetectionImage_ = null, this.image_ = e, this.crossOrigin_ = n?.crossOrigin ?? null, this.referrerPolicy_ = n?.referrerPolicy, this.canvas_ = {}, this.color_ = i, this.imageState_ = r === void 0 ? $.IDLE : r, this.size_ = e && e.width && e.height ? [e.width, e.height] : null, this.src_ = t, this.tainted_, this.ready_ = null;
	}
	initializeImage_() {
		this.image_ = new Image(), this.crossOrigin_ !== null && (this.image_.crossOrigin = this.crossOrigin_), this.referrerPolicy_ !== void 0 && (this.image_.referrerPolicy = this.referrerPolicy_);
	}
	isTainted_() {
		if (this.tainted_ === void 0 && this.imageState_ === $.LOADED) {
			let e = this.image_;
			if (!e) return !1;
			Mu ||= Qn(1, 1, void 0, { willReadFrequently: !0 }), Mu.drawImage(e, 0, 0);
			try {
				Mu.getImageData(0, 0, 1, 1), this.tainted_ = !1;
			} catch {
				Mu = null, this.tainted_ = !0;
			}
		}
		return this.tainted_ === !0;
	}
	dispatchChangeEvent_() {
		this.dispatchEvent(W.CHANGE);
	}
	handleImageError_() {
		this.imageState_ = $.ERROR, this.dispatchChangeEvent_();
	}
	handleImageLoad_() {
		this.imageState_ = $.LOADED;
		let e = this.image_;
		e && "width" in e && "height" in e && (this.size_ = [e.width, e.height]), this.dispatchChangeEvent_();
	}
	getImage(e) {
		this.image_ || this.initializeImage_(), this.replaceColor_(e);
		let t = this.image_;
		return this.canvas_[e] ? this.canvas_[e] : t;
	}
	setImage(e) {
		this.image_ = e;
	}
	getPixelRatio(e) {
		return this.replaceColor_(e), this.canvas_[e] ? e : 1;
	}
	getImageState() {
		return this.imageState_;
	}
	getHitDetectionImage() {
		if (this.image_ || this.initializeImage_(), !this.hitDetectionImage_) {
			if (this.isTainted_()) {
				let e = this.size_;
				if (!e) return this.image_;
				let t = e[0], n = e[1], r = Qn(t, n);
				r.fillRect(0, 0, t, n), this.hitDetectionImage_ = r.canvas;
			} else this.hitDetectionImage_ = this.image_;
		}
		return this.hitDetectionImage_;
	}
	getSize() {
		return this.size_;
	}
	getSrc() {
		return this.src_;
	}
	load() {
		if (this.imageState_ === $.IDLE) {
			this.image_ || this.initializeImage_(), this.imageState_ = $.LOADING;
			try {
				this.src_ !== void 0 && (this.image_.src = this.src_);
			} catch {
				this.handleImageError_();
			}
			this.image_ instanceof HTMLImageElement && or(this.image_, this.src_).then((e) => {
				this.image_ = e, this.handleImageLoad_();
			}).catch(this.handleImageError_.bind(this));
		}
	}
	replaceColor_(e) {
		if (!this.color_ || this.canvas_[e] || this.imageState_ !== $.LOADED) return;
		let t = this.image_;
		if (!t) return;
		let n = Qn(Math.ceil(t.width * e), Math.ceil(t.height * e)), r = n.canvas;
		n.scale(e, e), n.drawImage(t, 0, 0), n.globalCompositeOperation = "multiply", n.fillStyle = pl(this.color_), n.fillRect(0, 0, r.width / e, r.height / e), n.globalCompositeOperation = "destination-in", n.drawImage(t, 0, 0), this.canvas_[e] = r;
	}
	ready() {
		return this.ready_ ||= new Promise((e) => {
			if (this.imageState_ === $.LOADED || this.imageState_ === $.ERROR) e();
			else {
				let t = () => {
					(this.imageState_ === $.LOADED || this.imageState_ === $.ERROR) && (this.removeEventListener(W.CHANGE, t), e());
				};
				this.addEventListener(W.CHANGE, t);
			}
		}), this.ready_;
	}
};
function Pu(e, t, n, r, i, a) {
	let o = t === void 0 ? void 0 : ju.get(t, i);
	return o || (o = new Nu(e, e && "src" in e ? e.src || void 0 : t, n, r, i), t !== void 0 && ju.set(t, i, o, a)), a && o && t !== void 0 && !ju.getPattern(t, i) && ju.set(t, i, o, a), o;
}
// node_modules/ol/colorlike.js
function Fu(e) {
	return e ? Array.isArray(e) ? El(e) : typeof e == "object" && "src" in e ? Iu(e) : e : null;
}
function Iu(e) {
	if (!e.offset || !e.size) return ju.getPattern(e.src, e.color ?? null);
	let t = e.src + ":" + e.offset, n = ju.getPattern(t, e.color ?? null);
	if (n) return n;
	let r = ju.get(e.src, null);
	if (!r || r.getImageState() !== $.LOADED) return null;
	let i = Qn(e.size[0], e.size[1]);
	return i.drawImage(r.getImage(1), e.offset[0], e.offset[1], e.size[0], e.size[1], 0, 0, e.size[0], e.size[1]), Pu(i.canvas, t, {}, $.LOADED, e.color ?? null, !0), ju.getPattern(t, e.color ?? null);
}
// node_modules/ol/render/canvas.js
var Lu = "10px sans-serif", Ru = "#000", zu = "round", Bu = [], Vu = "round", Hu = "#000", Uu = "center", Wu = "middle", Gu = [
	0,
	0,
	0,
	0
], Ku = new an(), qu = null, Ju, Yu = {}, Xu = /* @__PURE__ */ new Set([
	"serif",
	"sans-serif",
	"monospace",
	"cursive",
	"fantasy",
	"system-ui",
	"ui-serif",
	"ui-sans-serif",
	"ui-monospace",
	"ui-rounded",
	"emoji",
	"math",
	"fangsong"
]);
function Zu(e, t, n) {
	return `${e} ${t} 16px "${n}"`;
}
var Qu = (function() {
	let e, t;
	async function n(e) {
		await t.ready;
		let n = Us(e);
		if (!n) return !1;
		let r = n.families[0].toLowerCase(), i = n.weight, a = [];
		return t.forEach((e) => {
			let t = e.family.replace(/^['"]|['"]$/g, "").toLowerCase(), o = Hs[e.weight] || e.weight;
			t === r && e.style === n.style && o == i && a.push(e);
		}), a.length !== 0 && (await Promise.all(a.map((e) => e.load().then(() => !0, () => !1)))).some((e) => e);
	}
	async function r() {
		await t.ready;
		let i = !0, a = Ku.getProperties(), o = Object.keys(a).filter((e) => a[e] < 100);
		for (let e = o.length - 1; e >= 0; --e) {
			let t = o[e], r = a[t];
			r < 100 && (await n(t) ? (An(Yu), Ku.set(t, 100)) : (r += 10, Ku.set(t, r, !0), r < 100 && (i = !1)));
		}
		e = void 0, i || (e = setTimeout(r, 100));
	}
	return async function(n) {
		t ||= wn ? self.fonts : document.fonts;
		let i = Us(n);
		if (!i) return;
		let a = i.families, o = !1;
		for (let e of a) {
			if (Xu.has(e)) continue;
			let t = Zu(i.style, i.weight, e);
			Ku.get(t) === void 0 && (Ku.set(t, 0, !0), o = !0);
		}
		o && (clearTimeout(e), e = setTimeout(r, 100));
	};
})(), $u = (function() {
	let e;
	return function(t) {
		let n = Yu[t];
		if (n == null) {
			if (wn) {
				let e = Us(t), r = ed(t, "Žg");
				n = (!e || isNaN(Number(e.lineHeight)) ? 1.2 : Number(e.lineHeight)) * (r.actualBoundingBoxAscent + r.actualBoundingBoxDescent);
			} else e || (e = document.createElement("div"), e.innerHTML = "M", e.style.minHeight = "0", e.style.maxHeight = "none", e.style.height = "auto", e.style.padding = "0", e.style.border = "none", e.style.position = "absolute", e.style.display = "block", e.style.left = "-99999px"), e.style.font = t, document.body.appendChild(e), n = e.offsetHeight, document.body.removeChild(e);
			Yu[t] = n;
		}
		return n;
	};
})();
function ed(e, t) {
	return qu ||= Qn(1, 1), e != Ju && (qu.font = e, Ju = qu.font), qu.measureText(t);
}
function td(e, t) {
	return ed(e, t).width;
}
function nd(e, t, n) {
	if (t in n) return n[t];
	let r = t.split("\n").reduce((t, n) => Math.max(t, td(e, n)), 0);
	return n[t] = r, r;
}
function rd(e, t) {
	let n = [], r = [], i = [], a = 0, o = 0, s = 0, c = 0;
	for (let l = 0, u = t.length; l <= u; l += 2) {
		let d = t[l];
		if (d === "\n" || l === u) {
			a = Math.max(a, o), i.push(o), o = 0, s += c, c = 0;
			continue;
		}
		let f = t[l + 1] || e.font, p = td(f, d);
		n.push(p), o += p;
		let m = $u(f);
		r.push(m), c = Math.max(c, m);
	}
	return {
		width: a,
		height: s,
		widths: n,
		heights: r,
		lineWidths: i
	};
}
function id(e, t, n, r, i, a, o, s, c, l, u) {
	e.save(), n !== 1 && (e.globalAlpha === void 0 ? e.globalAlpha = function(e) {
		return e.globalAlpha *= n;
	} : e.globalAlpha *= n), t && e.transform.apply(e, t), r.contextInstructions ? (e.translate(c, l), e.scale(u[0], u[1]), ad(r, e)) : u[0] < 0 || u[1] < 0 ? (e.translate(c, l), e.scale(u[0], u[1]), e.drawImage(r, i, a, o, s, 0, 0, o, s)) : e.drawImage(r, i, a, o, s, c, l, o * u[0], s * u[1]), e.restore();
}
function ad(e, t) {
	let n = t, r = e.contextInstructions;
	for (let e = 0, t = r.length; e < t; e += 2) if (Array.isArray(r[e + 1])) n[r[e]].apply(n, r[e + 1]);
	else {
		let t = r[e];
		n[t] = r[e + 1];
	}
}
// node_modules/ol/style/Image.js
var od = class e {
	constructor(e) {
		this.opacity_ = e.opacity, this.rotateWithView_ = e.rotateWithView, this.rotation_ = e.rotation, this.scale_ = e.scale, this.scaleArray_ = Pn(e.scale), this.displacement_ = e.displacement, this.declutterMode_ = e.declutterMode;
	}
	clone() {
		let t = this.getScale();
		return new e({
			opacity: this.getOpacity(),
			scale: Array.isArray(t) ? t.slice() : t,
			rotation: this.getRotation(),
			rotateWithView: this.getRotateWithView(),
			displacement: this.getDisplacement().slice(),
			declutterMode: this.getDeclutterMode()
		});
	}
	getOpacity() {
		return this.opacity_;
	}
	getRotateWithView() {
		return this.rotateWithView_;
	}
	getRotation() {
		return this.rotation_;
	}
	getScale() {
		return this.scale_;
	}
	getScaleArray() {
		return this.scaleArray_;
	}
	getDisplacement() {
		return this.displacement_;
	}
	getDeclutterMode() {
		return this.declutterMode_;
	}
	getAnchor() {
		return K();
	}
	getImage(e) {
		return K();
	}
	getHitDetectionImage() {
		return K();
	}
	getPixelRatio(e) {
		return 1;
	}
	getImageState() {
		return K();
	}
	getImageSize() {
		return K();
	}
	getOrigin() {
		return K();
	}
	getSize() {
		return K();
	}
	setDisplacement(e) {
		this.displacement_ = e;
	}
	setOpacity(e) {
		this.opacity_ = e;
	}
	setRotateWithView(e) {
		this.rotateWithView_ = e;
	}
	setRotation(e) {
		this.rotation_ = e;
	}
	setScale(e) {
		this.scale_ = e, this.scaleArray_ = Pn(e);
	}
	listenImageChange(e) {
		K();
	}
	load() {
		K();
	}
	unlistenImageChange(e) {
		K();
	}
	ready() {
		return Promise.resolve();
	}
}, sd = class e extends od {
	constructor(e) {
		super({
			opacity: 1,
			rotateWithView: e.rotateWithView !== void 0 && e.rotateWithView,
			rotation: e.rotation === void 0 ? 0 : e.rotation,
			scale: e.scale === void 0 ? 1 : e.scale,
			displacement: e.displacement === void 0 ? [0, 0] : e.displacement,
			declutterMode: e.declutterMode
		}), this.hitDetectionCanvas_ = null, this.fill_ = e.fill === void 0 ? null : e.fill, this.origin_ = [0, 0], this.points_ = e.points, this.radius = e.radius, this.radius2_ = e.radius2, this.angle_ = e.angle === void 0 ? 0 : e.angle, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.size_, this.renderOptions_, this.imageState_ = this.fill_ && this.fill_.loading() ? $.LOADING : $.LOADED, this.imageState_ === $.LOADING && this.ready().then(() => this.imageState_ = $.LOADED), this.render();
	}
	clone() {
		let t = this.getScale(), n = new e({
			fill: this.getFill()?.clone(),
			points: this.getPoints(),
			radius: this.getRadius(),
			radius2: this.getRadius2(),
			angle: this.getAngle(),
			stroke: this.getStroke()?.clone(),
			rotation: this.getRotation(),
			rotateWithView: this.getRotateWithView(),
			scale: Array.isArray(t) ? t.slice() : t,
			displacement: this.getDisplacement().slice(),
			declutterMode: this.getDeclutterMode()
		});
		return n.setOpacity(this.getOpacity()), n;
	}
	getAnchor() {
		let e = this.size_, t = this.getDisplacement(), n = this.getScaleArray();
		return [e[0] / 2 - t[0] / n[0], e[1] / 2 + t[1] / n[1]];
	}
	getAngle() {
		return this.angle_;
	}
	getFill() {
		return this.fill_;
	}
	setFill(e) {
		this.fill_ = e, this.render();
	}
	getHitDetectionImage() {
		return this.hitDetectionCanvas_ ||= this.createHitDetectionCanvas_(this.renderOptions_), this.hitDetectionCanvas_;
	}
	getImage(e) {
		let t = this.fill_?.getKey(), n = `${e},${this.angle_},${this.radius},${this.radius2_},${this.points_},${t}` + Object.values(this.renderOptions_).join(","), r = ju.get(n, null)?.getImage(1);
		if (!r) {
			let t = this.renderOptions_, i = Math.ceil(t.size * e), a = Qn(i, i);
			this.draw_(t, a, e), r = a.canvas;
			let o = new Nu(r, void 0, {}, $.LOADED, null);
			ju.set(n, null, o), createImageBitmap(r).then((e) => {
				o.setImage(e);
			});
		}
		return r;
	}
	getPixelRatio(e) {
		return e;
	}
	getImageSize() {
		return this.size_;
	}
	getImageState() {
		return this.imageState_;
	}
	getOrigin() {
		return this.origin_;
	}
	getPoints() {
		return this.points_;
	}
	getRadius() {
		return this.radius;
	}
	setRadius(e) {
		this.radius !== e && (this.radius = e, this.render());
	}
	getRadius2() {
		return this.radius2_;
	}
	setRadius2(e) {
		this.radius2_ !== e && (this.radius2_ = e, this.render());
	}
	getSize() {
		return this.size_;
	}
	getStroke() {
		return this.stroke_;
	}
	setStroke(e) {
		this.stroke_ = e, this.render();
	}
	listenImageChange(e) {}
	load() {}
	unlistenImageChange(e) {}
	calculateLineJoinSize_(e, t, n) {
		if (t === 0 || this.points_ === Infinity || e !== "bevel" && e !== "miter") return t;
		let r = this.radius, i = this.radius2_ === void 0 ? r : this.radius2_;
		if (r < i) {
			let e = r;
			r = i, i = e;
		}
		let a = this.radius2_ === void 0 ? this.points_ : this.points_ * 2, o = 2 * Math.PI / a, s = i * Math.sin(o), c = Math.sqrt(i * i - s * s), l = r - c, u = Math.sqrt(s * s + l * l), d = u / s;
		if (e === "miter" && d <= n) return d * t;
		let f = t / 2 / d, p = t / 2 * (l / u), m = Math.sqrt((r + f) * (r + f) + p * p) - r;
		if (this.radius2_ === void 0 || e === "bevel") return m * 2;
		let h = r * Math.sin(o), g = Math.sqrt(r * r - h * h), _ = i - g, v = Math.sqrt(h * h + _ * _) / h;
		if (v <= n) {
			let e = v * t / 2 - i - r;
			return 2 * Math.max(m, e);
		}
		return m * 2;
	}
	createRenderOptions() {
		let e = zu, t = Vu, n = 0, r = null, i = 0, a, o = 0;
		this.stroke_ && (a = Fu(this.stroke_.getColor() ?? "#000"), o = this.stroke_.getWidth() ?? 1, r = this.stroke_.getLineDash(), i = this.stroke_.getLineDashOffset() ?? 0, t = this.stroke_.getLineJoin() ?? "round", e = this.stroke_.getLineCap() ?? "round", n = this.stroke_.getMiterLimit() ?? 10);
		let s = this.calculateLineJoinSize_(t, o, n), c = Math.max(this.radius, this.radius2_ || 0), l = Math.ceil(2 * c + s);
		return {
			strokeStyle: a,
			strokeWidth: o,
			size: l,
			lineCap: e,
			lineDash: r,
			lineDashOffset: i,
			lineJoin: t,
			miterLimit: n
		};
	}
	render() {
		this.renderOptions_ = this.createRenderOptions();
		let e = this.renderOptions_.size;
		this.hitDetectionCanvas_ = null, this.size_ = [e, e];
	}
	draw_(e, t, n) {
		if (t.scale(n, n), t.translate(e.size / 2, e.size / 2), this.createPath_(t), this.fill_) {
			let e = this.fill_.getColor();
			e === null && (e = Ru), t.fillStyle = Fu(e), t.fill();
		}
		e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineCap = e.lineCap, t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	createHitDetectionCanvas_(e) {
		let t;
		if (this.fill_) {
			let n = this.fill_.getColor(), r = 0;
			typeof n == "string" && (n = Tl(n)), n === null ? r = 1 : Array.isArray(n) && (r = n.length === 4 ? n[3] : 1), r === 0 && (t = Qn(e.size, e.size), this.drawHitDetectionCanvas_(e, t));
		}
		return t ? t.canvas : this.getImage(1);
	}
	createPath_(e) {
		let t = this.points_, n = this.radius;
		if (t === Infinity) e.arc(0, 0, n, 0, 2 * Math.PI);
		else {
			let r = this.radius2_ === void 0 ? n : this.radius2_;
			this.radius2_ !== void 0 && (t *= 2);
			let i = this.angle_ - Math.PI / 2, a = 2 * Math.PI / t;
			for (let o = 0; o < t; o++) {
				let t = i + o * a, s = o % 2 == 0 ? n : r;
				e.lineTo(s * Math.cos(t), s * Math.sin(t));
			}
			e.closePath();
		}
	}
	drawHitDetectionCanvas_(e, t) {
		t.translate(e.size / 2, e.size / 2), this.createPath_(t), t.fillStyle = Ru, t.fill(), e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	ready() {
		return this.fill_ ? this.fill_.ready() : Promise.resolve();
	}
}, cd = class e extends sd {
	constructor(e) {
		e ||= { radius: 5 }, super({
			points: Infinity,
			fill: e.fill,
			radius: e.radius,
			stroke: e.stroke,
			scale: e.scale === void 0 ? 1 : e.scale,
			rotation: e.rotation === void 0 ? 0 : e.rotation,
			rotateWithView: e.rotateWithView !== void 0 && e.rotateWithView,
			displacement: e.displacement === void 0 ? [0, 0] : e.displacement,
			declutterMode: e.declutterMode
		});
	}
	clone() {
		let t = this.getScale(), n = new e({
			fill: this.getFill()?.clone(),
			stroke: this.getStroke()?.clone(),
			radius: this.getRadius(),
			scale: Array.isArray(t) ? t.slice() : t,
			rotation: this.getRotation(),
			rotateWithView: this.getRotateWithView(),
			displacement: this.getDisplacement().slice(),
			declutterMode: this.getDeclutterMode()
		});
		return n.setOpacity(this.getOpacity()), n;
	}
}, ld = class e {
	constructor(e) {
		e ||= {}, this.patternImage_ = null, this.color_ = null, e.color !== void 0 && this.setColor(e.color);
	}
	clone() {
		let t = this.getColor();
		return new e({ color: Array.isArray(t) ? t.slice() : t || void 0 });
	}
	getColor() {
		return this.color_;
	}
	setColor(e) {
		if (typeof e == "object" && e && "src" in e) {
			let t = Pu(null, e.src, { crossOrigin: "anonymous" }, void 0, e.offset ? null : e.color ? e.color : null, !(e.offset && e.size));
			t.ready().then(() => {
				this.patternImage_ = null;
			}), t.getImageState() === $.IDLE && t.load(), t.getImageState() === $.LOADING && (this.patternImage_ = t);
		}
		this.color_ = e;
	}
	getKey() {
		let e = this.getColor();
		return e ? e instanceof CanvasPattern || e instanceof CanvasGradient ? xr(e) : typeof e == "object" && "src" in e ? e.src + ":" + e.offset : Tl(e).toString() : "";
	}
	loading() {
		return !!this.patternImage_;
	}
	ready() {
		return this.patternImage_ ? this.patternImage_.ready() : Promise.resolve();
	}
};
// node_modules/ol/style/Icon.js
function ud(e, t, n, r) {
	return n !== void 0 && r !== void 0 ? [n / e, r / t] : n === void 0 ? r === void 0 ? 1 : r / t : n / e;
}
var dd = class e extends od {
	constructor(e) {
		e ||= {};
		let t = e.opacity === void 0 ? 1 : e.opacity, n = e.rotation === void 0 ? 0 : e.rotation, r = e.scale === void 0 ? 1 : e.scale, i = e.rotateWithView !== void 0 && e.rotateWithView;
		super({
			opacity: t,
			rotation: n,
			scale: r,
			displacement: e.displacement === void 0 ? [0, 0] : e.displacement,
			rotateWithView: i,
			declutterMode: e.declutterMode
		}), this.anchor_ = e.anchor === void 0 ? [.5, .5] : e.anchor, this.normalizedAnchor_ = null, this.anchorOrigin_ = e.anchorOrigin === void 0 ? "top-left" : e.anchorOrigin, this.anchorXUnits_ = e.anchorXUnits === void 0 ? "fraction" : e.anchorXUnits, this.anchorYUnits_ = e.anchorYUnits === void 0 ? "fraction" : e.anchorYUnits, this.crossOrigin_ = e.crossOrigin === void 0 ? null : e.crossOrigin, this.referrerPolicy_ = e.referrerPolicy;
		let a = e.img === void 0 ? null : e.img, o = e.src;
		Bn(!(o !== void 0 && a), "`image` and `src` cannot be provided at the same time"), (o === void 0 || o.length === 0) && a && (o = a.src || xr(a)), Bn(o !== void 0 && o.length > 0, "A defined and non-empty `src` or `image` must be provided"), Bn(e.width === void 0 && e.height === void 0 || e.scale === void 0, "`width` or `height` cannot be provided together with `scale`");
		let s;
		if (e.src === void 0 ? a !== void 0 && (s = "complete" in a ? a.complete ? a.src ? $.LOADED : $.IDLE : $.LOADING : $.LOADED) : s = $.IDLE, this.color_ = e.color === void 0 ? null : Tl(e.color), this.iconImage_ = Pu(a, o, {
			crossOrigin: this.crossOrigin_,
			referrerPolicy: this.referrerPolicy_
		}, s, this.color_), this.offset_ = e.offset === void 0 ? [0, 0] : e.offset, this.offsetOrigin_ = e.offsetOrigin === void 0 ? "top-left" : e.offsetOrigin, this.origin_ = null, this.size_ = e.size === void 0 ? null : e.size, this.initialOptions_, e.width !== void 0 || e.height !== void 0) {
			let t, n;
			if (e.size) [t, n] = e.size;
			else {
				let r = this.getImage(1);
				if (r.width && r.height) t = r.width, n = r.height;
				else if (r instanceof HTMLImageElement) {
					this.initialOptions_ = e;
					let t = () => {
						if (this.unlistenImageChange(t), !this.initialOptions_) return;
						let n = this.iconImage_.getSize();
						n && this.setScale(ud(n[0], n[1], e.width, e.height));
					};
					this.listenImageChange(t);
					return;
				}
			}
			t !== void 0 && this.setScale(ud(t, n, e.width, e.height));
		}
	}
	clone() {
		let t, n, r;
		return this.initialOptions_ ? (n = this.initialOptions_.width, r = this.initialOptions_.height) : (t = this.getScale(), t = Array.isArray(t) ? t.slice() : t), new e({
			anchor: this.anchor_.slice(),
			anchorOrigin: this.anchorOrigin_,
			anchorXUnits: this.anchorXUnits_,
			anchorYUnits: this.anchorYUnits_,
			color: this.color_ && this.color_.slice ? this.color_.slice() : this.color_ || void 0,
			crossOrigin: this.crossOrigin_,
			referrerPolicy: this.referrerPolicy_,
			offset: this.offset_.slice(),
			offsetOrigin: this.offsetOrigin_,
			opacity: this.getOpacity(),
			rotateWithView: this.getRotateWithView(),
			rotation: this.getRotation(),
			scale: t,
			width: n,
			height: r,
			size: this.size_ === null ? void 0 : this.size_.slice(),
			src: this.getSrc(),
			displacement: this.getDisplacement().slice(),
			declutterMode: this.getDeclutterMode()
		});
	}
	getAnchor() {
		let e = this.normalizedAnchor_;
		if (!e) {
			e = this.anchor_;
			let t = this.getSize();
			if (this.anchorXUnits_ == "fraction" || this.anchorYUnits_ == "fraction") {
				if (!t) return null;
				e = this.anchor_.slice(), this.anchorXUnits_ == "fraction" && (e[0] *= t[0]), this.anchorYUnits_ == "fraction" && (e[1] *= t[1]);
			}
			if (this.anchorOrigin_ != "top-left") {
				if (!t) return null;
				e === this.anchor_ && (e = this.anchor_.slice()), (this.anchorOrigin_ == "top-right" || this.anchorOrigin_ == "bottom-right") && (e[0] = -e[0] + t[0]), (this.anchorOrigin_ == "bottom-left" || this.anchorOrigin_ == "bottom-right") && (e[1] = -e[1] + t[1]);
			}
			this.normalizedAnchor_ = e;
		}
		let t = this.getDisplacement(), n = this.getScaleArray();
		return [e[0] - t[0] / n[0], e[1] + t[1] / n[1]];
	}
	setAnchor(e) {
		this.anchor_ = e, this.normalizedAnchor_ = null;
	}
	getColor() {
		return this.color_;
	}
	setColor(e) {
		let t = e ? Tl(e) : null;
		if (this.color_ === t || this.color_ && t && this.color_.length === t.length && this.color_.every((e, n) => e === t[n])) return;
		this.color_ = t;
		let n = this.getSrc(), r = n === void 0 ? this.getHitDetectionImage() : null, i = n === void 0 ? this.iconImage_.getImageState() : $.IDLE;
		this.iconImage_ = Pu(r, n, {
			crossOrigin: this.crossOrigin_,
			referrerPolicy: this.referrerPolicy_
		}, i, this.color_);
	}
	getImage(e) {
		return this.iconImage_.getImage(e);
	}
	getPixelRatio(e) {
		return this.iconImage_.getPixelRatio(e);
	}
	getImageSize() {
		return this.iconImage_.getSize();
	}
	getImageState() {
		return this.iconImage_.getImageState();
	}
	getHitDetectionImage() {
		return this.iconImage_.getHitDetectionImage();
	}
	getOrigin() {
		if (this.origin_) return this.origin_;
		let e = this.offset_;
		if (this.offsetOrigin_ != "top-left") {
			let t = this.getSize(), n = this.iconImage_.getSize();
			if (!t || !n) return null;
			e = e.slice(), (this.offsetOrigin_ == "top-right" || this.offsetOrigin_ == "bottom-right") && (e[0] = n[0] - t[0] - e[0]), (this.offsetOrigin_ == "bottom-left" || this.offsetOrigin_ == "bottom-right") && (e[1] = n[1] - t[1] - e[1]);
		}
		return this.origin_ = e, this.origin_;
	}
	getSrc() {
		return this.iconImage_.getSrc();
	}
	setSrc(e) {
		this.iconImage_ = Pu(null, e, {
			crossOrigin: this.crossOrigin_,
			referrerPolicy: this.referrerPolicy_
		}, $.IDLE, this.color_);
	}
	getSize() {
		return this.size_ ? this.size_ : this.iconImage_.getSize();
	}
	getWidth() {
		let e = this.getScaleArray();
		if (this.size_) return this.size_[0] * e[0];
		if (this.iconImage_.getImageState() == $.LOADED) {
			let t = this.iconImage_.getSize();
			if (t) return t[0] * e[0];
		}
	}
	getHeight() {
		let e = this.getScaleArray();
		if (this.size_) return this.size_[1] * e[1];
		if (this.iconImage_.getImageState() == $.LOADED) {
			let t = this.iconImage_.getSize();
			if (t) return t[1] * e[1];
		}
	}
	setScale(e) {
		delete this.initialOptions_, super.setScale(e);
	}
	listenImageChange(e) {
		this.iconImage_.addEventListener(W.CHANGE, e);
	}
	load() {
		this.iconImage_.load();
	}
	unlistenImageChange(e) {
		this.iconImage_.removeEventListener(W.CHANGE, e);
	}
	ready() {
		return this.iconImage_.ready();
	}
}, fd = class e {
	constructor(e) {
		e ||= {}, this.color_ = e.color === void 0 ? null : e.color, this.lineCap_ = e.lineCap, this.lineDash_ = e.lineDash === void 0 ? null : e.lineDash, this.lineDashOffset_ = e.lineDashOffset, this.lineJoin_ = e.lineJoin, this.miterLimit_ = e.miterLimit, this.offset_ = e.offset, this.width_ = e.width;
	}
	clone() {
		let t = this.getColor();
		return new e({
			color: Array.isArray(t) ? t.slice() : t || void 0,
			lineCap: this.getLineCap(),
			lineDash: this.getLineDash()?.slice(),
			lineDashOffset: this.getLineDashOffset(),
			lineJoin: this.getLineJoin(),
			miterLimit: this.getMiterLimit(),
			offset: this.getOffset(),
			width: this.getWidth()
		});
	}
	getColor() {
		return this.color_;
	}
	getLineCap() {
		return this.lineCap_;
	}
	getLineDash() {
		return this.lineDash_;
	}
	getLineDashOffset() {
		return this.lineDashOffset_;
	}
	getLineJoin() {
		return this.lineJoin_;
	}
	getMiterLimit() {
		return this.miterLimit_;
	}
	getOffset() {
		return this.offset_;
	}
	getWidth() {
		return this.width_;
	}
	setColor(e) {
		this.color_ = e;
	}
	setLineCap(e) {
		this.lineCap_ = e;
	}
	setLineDash(e) {
		this.lineDash_ = e;
	}
	setLineDashOffset(e) {
		this.lineDashOffset_ = e;
	}
	setLineJoin(e) {
		this.lineJoin_ = e;
	}
	setMiterLimit(e) {
		this.miterLimit_ = e;
	}
	setOffset(e) {
		this.offset_ = e;
	}
	setWidth(e) {
		this.width_ = e;
	}
}, pd = class e {
	constructor(e) {
		e ||= {}, this.geometry_ = null, this.geometryFunction_ = _d, e.geometry !== void 0 && this.setGeometry(e.geometry), this.fill_ = e.fill === void 0 ? null : e.fill, this.image_ = e.image === void 0 ? null : e.image, this.renderer_ = e.renderer === void 0 ? null : e.renderer, this.hitDetectionRenderer_ = e.hitDetectionRenderer === void 0 ? null : e.hitDetectionRenderer, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.text_ = e.text === void 0 ? null : e.text, this.zIndex_ = e.zIndex;
	}
	clone() {
		let t = this.getGeometry();
		return t && typeof t == "object" && (t = t.clone()), new e({
			geometry: t ?? void 0,
			fill: this.getFill()?.clone(),
			image: this.getImage()?.clone(),
			renderer: this.getRenderer() ?? void 0,
			stroke: this.getStroke()?.clone(),
			text: this.getText()?.clone(),
			zIndex: this.getZIndex()
		});
	}
	getRenderer() {
		return this.renderer_;
	}
	setRenderer(e) {
		this.renderer_ = e;
	}
	setHitDetectionRenderer(e) {
		this.hitDetectionRenderer_ = e;
	}
	getHitDetectionRenderer() {
		return this.hitDetectionRenderer_;
	}
	getGeometry() {
		return this.geometry_;
	}
	getGeometryFunction() {
		return this.geometryFunction_;
	}
	getFill() {
		return this.fill_;
	}
	setFill(e) {
		this.fill_ = e;
	}
	getImage() {
		return this.image_;
	}
	setImage(e) {
		this.image_ = e;
	}
	getStroke() {
		return this.stroke_;
	}
	setStroke(e) {
		this.stroke_ = e;
	}
	getText() {
		return this.text_;
	}
	setText(e) {
		this.text_ = e;
	}
	getZIndex() {
		return this.zIndex_;
	}
	setGeometry(e) {
		typeof e == "function" ? this.geometryFunction_ = e : typeof e == "string" ? this.geometryFunction_ = function(t) {
			return t.get(e);
		} : e ? e !== void 0 && (this.geometryFunction_ = function() {
			return e;
		}) : this.geometryFunction_ = _d, this.geometry_ = e;
	}
	setZIndex(e) {
		this.zIndex_ = e;
	}
};
function md(e) {
	let t;
	if (typeof e == "function") t = e;
	else {
		let n;
		Array.isArray(e) ? n = e : (Bn(typeof e.getZIndex == "function", "Expected an `Style` or an array of `Style`"), n = [e]), t = function() {
			return n;
		};
	}
	return t;
}
var hd = null;
function gd(e, t) {
	if (!hd) {
		let e = new ld({ color: "rgba(255,255,255,0.4)" }), t = new fd({
			color: "#3399CC",
			width: 1.25
		});
		hd = [new pd({
			image: new cd({
				fill: e,
				stroke: t,
				radius: 5
			}),
			fill: e,
			stroke: t
		})];
	}
	return hd;
}
function _d(e) {
	return e.getGeometry();
}
// node_modules/ol/style/Text.js
var vd = "#333", yd = class e {
	constructor(e) {
		e ||= {}, this.font_ = e.font, this.rotation_ = e.rotation, this.rotateWithView_ = e.rotateWithView, this.keepUpright_ = e.keepUpright, this.scale_ = e.scale, this.scaleArray_ = Pn(e.scale === void 0 ? 1 : e.scale), this.text_ = e.text, this.textAlign_ = e.textAlign, this.justify_ = e.justify, this.repeat_ = e.repeat, this.textBaseline_ = e.textBaseline, this.fill_ = e.fill === void 0 ? new ld({ color: vd }) : e.fill, this.maxAngle_ = e.maxAngle === void 0 ? Math.PI / 4 : e.maxAngle, this.placement_ = e.placement === void 0 ? "point" : e.placement, this.overflow_ = !!e.overflow, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.offsetX_ = e.offsetX === void 0 ? 0 : e.offsetX, this.offsetY_ = e.offsetY === void 0 ? 0 : e.offsetY, this.backgroundFill_ = e.backgroundFill ? e.backgroundFill : null, this.backgroundStroke_ = e.backgroundStroke ? e.backgroundStroke : null, this.padding_ = e.padding === void 0 ? null : e.padding, this.declutterMode_ = e.declutterMode;
	}
	clone() {
		let t = this.getScale();
		return new e({
			font: this.getFont(),
			placement: this.getPlacement(),
			repeat: this.getRepeat(),
			maxAngle: this.getMaxAngle(),
			overflow: this.getOverflow(),
			rotation: this.getRotation(),
			rotateWithView: this.getRotateWithView(),
			keepUpright: this.getKeepUpright(),
			scale: Array.isArray(t) ? t.slice() : t,
			text: this.getText(),
			textAlign: this.getTextAlign(),
			justify: this.getJustify(),
			textBaseline: this.getTextBaseline(),
			fill: this.getFill() instanceof ld ? this.getFill().clone() : this.getFill(),
			stroke: this.getStroke()?.clone(),
			offsetX: this.getOffsetX(),
			offsetY: this.getOffsetY(),
			backgroundFill: this.getBackgroundFill()?.clone(),
			backgroundStroke: this.getBackgroundStroke()?.clone(),
			padding: this.getPadding() || void 0,
			declutterMode: this.getDeclutterMode()
		});
	}
	getOverflow() {
		return this.overflow_;
	}
	getFont() {
		return this.font_;
	}
	getMaxAngle() {
		return this.maxAngle_;
	}
	getPlacement() {
		return this.placement_;
	}
	getRepeat() {
		return this.repeat_;
	}
	getOffsetX() {
		return this.offsetX_;
	}
	getOffsetY() {
		return this.offsetY_;
	}
	getFill() {
		return this.fill_;
	}
	getRotateWithView() {
		return this.rotateWithView_;
	}
	getKeepUpright() {
		return this.keepUpright_;
	}
	getRotation() {
		return this.rotation_;
	}
	getScale() {
		return this.scale_;
	}
	getScaleArray() {
		return this.scaleArray_;
	}
	getStroke() {
		return this.stroke_;
	}
	getText() {
		return this.text_;
	}
	getTextAlign() {
		return this.textAlign_;
	}
	getJustify() {
		return this.justify_;
	}
	getTextBaseline() {
		return this.textBaseline_;
	}
	getBackgroundFill() {
		return this.backgroundFill_;
	}
	getBackgroundStroke() {
		return this.backgroundStroke_;
	}
	getPadding() {
		return this.padding_;
	}
	getDeclutterMode() {
		return this.declutterMode_;
	}
	setOverflow(e) {
		this.overflow_ = e;
	}
	setFont(e) {
		this.font_ = e;
	}
	setMaxAngle(e) {
		this.maxAngle_ = e;
	}
	setOffsetX(e) {
		this.offsetX_ = e;
	}
	setOffsetY(e) {
		this.offsetY_ = e;
	}
	setPlacement(e) {
		this.placement_ = e;
	}
	setRepeat(e) {
		this.repeat_ = e;
	}
	setRotateWithView(e) {
		this.rotateWithView_ = e;
	}
	setKeepUpright(e) {
		this.keepUpright_ = e;
	}
	setFill(e) {
		this.fill_ = e;
	}
	setRotation(e) {
		this.rotation_ = e;
	}
	setScale(e) {
		this.scale_ = e, this.scaleArray_ = Pn(e === void 0 ? 1 : e);
	}
	setStroke(e) {
		this.stroke_ = e;
	}
	setText(e) {
		this.text_ = e;
	}
	setTextAlign(e) {
		this.textAlign_ = e;
	}
	setJustify(e) {
		this.justify_ = e;
	}
	setTextBaseline(e) {
		this.textBaseline_ = e;
	}
	setBackgroundFill(e) {
		this.backgroundFill_ = e;
	}
	setBackgroundStroke(e) {
		this.backgroundStroke_ = e;
	}
	setPadding(e) {
		this.padding_ = e;
	}
};
// node_modules/ol/render/canvas/style.js
function bd(e) {
	return !0;
}
function xd(e, t) {
	t ??= Wl();
	let n = wd(e, t), r = fu();
	return function(e, i) {
		if (r.properties = e.getPropertiesInternal() ?? {}, r.resolution = i, t.featureId) {
			let t = e.getId();
			t === void 0 ? r.featureId = null : r.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (r.geometryType = du(t));
		}
		return n(r);
	};
}
function Sd(e, t) {
	t ??= Wl();
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = Td(e[i], t);
	let i = fu(), a = Array(n);
	return function(e, o) {
		if (i.properties = e.getPropertiesInternal() ?? {}, i.resolution = o, t.featureId) {
			let t = e.getId();
			t === void 0 ? i.featureId = null : i.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (i.geometryType = du(t));
		}
		let s = 0;
		for (let e = 0; e < n; ++e) {
			let t = r[e](i);
			t && (a[s] = t, s += 1);
		}
		return a.length = s, a;
	};
}
function Cd(e, t) {
	if (t ??= Wl(), !Array.isArray(e)) return Sd([e], t);
	let n = e.length;
	if ("style" in e[0]) {
		let r = Array(n);
		for (let t = 0; t < n; ++t) {
			let n = e[t];
			if (!("style" in n)) throw Error("Expected a list of rules with a style property");
			r[t] = n;
		}
		return xd(r, t);
	}
	return Sd(e, t);
}
function wd(e, t) {
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) {
		let n = e[i], a = "filter" in n && n.filter !== void 0 ? pu(n.filter, Ol, t) : bd, o;
		if (Array.isArray(n.style)) {
			let e = n.style.length;
			o = Array(e);
			for (let r = 0; r < e; ++r) o[r] = Td(n.style[r], t);
		} else o = [Td(n.style, t)];
		r[i] = {
			filter: a,
			styles: o
		};
	}
	return function(t) {
		let i = [], a = !1;
		for (let o = 0; o < n; ++o) {
			let n = r[o].filter;
			if (n(t) && !(e[o].else && a)) {
				a = !0;
				for (let e of r[o].styles) {
					let n = e(t);
					n && i.push(n);
				}
			}
		}
		return i;
	};
}
function Td(e, t) {
	let n = Ed(e, "", t), r = Dd(e, "", t), i = Od(e, t), a = kd(e, t), o = Pd(e, "z-index", t);
	if (!n && !r && !i && !a && !dn(e)) throw Error("No fill, stroke, point, or text symbolizer properties in style: " + JSON.stringify(e));
	let s = new pd();
	return function(e) {
		let t = !0;
		if (n) {
			let r = n(e);
			r && (t = !1), s.setFill(r);
		}
		if (r) {
			let n = r(e);
			n && (t = !1), s.setStroke(n);
		}
		if (i) {
			let n = i(e);
			n && (t = !1), s.setText(n);
		}
		if (a) {
			let n = a(e);
			n && (t = !1), s.setImage(n);
		}
		return o && s.setZIndex(o(e)), t ? null : s;
	};
}
function Ed(e, t, n) {
	let r;
	if (t + "fill-pattern-src" in e) r = Id(e, t + "fill-", n);
	else {
		if (Nd(e, t + "fill-color") === "none") return (e) => null;
		r = Rd(e, t + "fill-color", n);
	}
	if (!r) return null;
	let i = new ld();
	return function(e) {
		let t = r(e);
		return t === rl ? null : (i.setColor(t), i);
	};
}
function Dd(e, t, n) {
	let r = Pd(e, t + "stroke-width", n), i = Rd(e, t + "stroke-color", n);
	if (!r && !i) return null;
	let a = Fd(e, t + "stroke-line-cap", n), o = Fd(e, t + "stroke-line-join", n), s = zd(e, t + "stroke-line-dash", n), c = Pd(e, t + "stroke-line-dash-offset", n), l = Pd(e, t + "stroke-miter-limit", n), u = Pd(e, t + "stroke-offset", n), d = new fd();
	return function(e) {
		if (i) {
			let t = i(e);
			if (t === rl) return null;
			d.setColor(t);
		}
		if (r && d.setWidth(r(e)), a) {
			let t = a(e);
			if (t !== "butt" && t !== "round" && t !== "square") throw Error("Expected butt, round, or square line cap");
			d.setLineCap(t);
		}
		if (o) {
			let t = o(e);
			if (t !== "bevel" && t !== "round" && t !== "miter") throw Error("Expected bevel, round, or miter line join");
			d.setLineJoin(t);
		}
		return s && d.setLineDash(s(e)), c && d.setLineDashOffset(c(e)), l && d.setMiterLimit(l(e)), u && d.setOffset(u(e)), d;
	};
}
function Od(e, t) {
	let n = "text-", r = Fd(e, "text-value", t);
	if (!r) return null;
	let i = Ed(e, n, t), a = Ed(e, "text-background-", t), o = Dd(e, n, t), s = Dd(e, "text-background-", t), c = Fd(e, "text-font", t), l = Pd(e, "text-max-angle", t), u = Pd(e, "text-offset-x", t), d = Pd(e, "text-offset-y", t), f = Ld(e, "text-overflow", t), p = Fd(e, "text-placement", t), m = Pd(e, "text-repeat", t), h = Hd(e, "text-scale", t), g = Ld(e, "text-rotate-with-view", t), _ = Pd(e, "text-rotation", t), v = Fd(e, "text-align", t), y = Fd(e, "text-justify", t), b = Fd(e, "text-baseline", t), x = Ld(e, "text-keep-upright", t), S = zd(e, "text-padding", t), C = new yd({ declutterMode: Yd(e, "text-declutter-mode") });
	return function(e) {
		if (C.setText(r(e)), i && C.setFill(i(e)), a && C.setBackgroundFill(a(e)), o && C.setStroke(o(e)), s && C.setBackgroundStroke(s(e)), c && C.setFont(c(e)), l && C.setMaxAngle(l(e)), u && C.setOffsetX(u(e)), d && C.setOffsetY(d(e)), f && C.setOverflow(f(e)), p) {
			let t = p(e);
			if (t !== "point" && t !== "line") throw Error("Expected point or line for text-placement");
			C.setPlacement(t);
		}
		if (m && C.setRepeat(m(e)), h && C.setScale(h(e)), g && C.setRotateWithView(g(e)), _ && C.setRotation(_(e)), v) {
			let t = v(e);
			if (t !== "left" && t !== "center" && t !== "right" && t !== "end" && t !== "start") throw Error("Expected left, right, center, start, or end for text-align");
			C.setTextAlign(t);
		}
		if (y) {
			let t = y(e);
			if (t !== "left" && t !== "right" && t !== "center") throw Error("Expected left, right, or center for text-justify");
			C.setJustify(t);
		}
		if (b) {
			let t = b(e);
			if (t !== "bottom" && t !== "top" && t !== "middle" && t !== "alphabetic" && t !== "hanging") throw Error("Expected bottom, top, middle, alphabetic, or hanging for text-baseline");
			C.setTextBaseline(t);
		}
		return S && C.setPadding(S(e)), x && C.setKeepUpright(x(e)), C;
	};
}
function kd(e, t) {
	return "icon-src" in e ? Ad(e, t) : "shape-points" in e ? jd(e, t) : "circle-radius" in e ? Md(e, t) : null;
}
function Ad(e, t) {
	let n = "icon-src", r = Zd(Nd(e, n), n), i = Bd(e, "icon-anchor", t), a = Hd(e, "icon-scale", t), o = Pd(e, "icon-opacity", t), s = Bd(e, "icon-displacement", t), c = Pd(e, "icon-rotation", t), l = Ld(e, "icon-rotate-with-view", t), u = Kd(e, "icon-anchor-origin"), d = qd(e, "icon-anchor-x-units"), f = qd(e, "icon-anchor-y-units"), p = Nd(e, "icon-color"), m, h = null;
	p !== void 0 && (Array.isArray(p) && p.length > 0 && typeof p[0] == "string" ? h = Rd(e, "icon-color", t) : m = $d(p, "icon-color"));
	let g = Gd(e, "icon-cross-origin"), _ = Jd(e, "icon-offset"), v = Kd(e, "icon-offset-origin"), y = Ud(e, "icon-width"), b = {
		src: r,
		anchorOrigin: u,
		anchorXUnits: d,
		anchorYUnits: f,
		crossOrigin: g,
		offset: _,
		offsetOrigin: v,
		height: Ud(e, "icon-height"),
		width: y,
		size: Wd(e, "icon-size"),
		declutterMode: Yd(e, "icon-declutter-mode")
	}, x = null;
	return function(e) {
		if (x) h && x.setColor(h(e));
		else {
			let t = h ? h(e) : m;
			x = new dd(t === void 0 ? Object.assign({}, b) : Object.assign({}, b, { color: t }));
		}
		return o && x.setOpacity(o(e)), s && x.setDisplacement(s(e)), c && x.setRotation(c(e)), l && x.setRotateWithView(l(e)), a && x.setScale(a(e)), i && x.setAnchor(i(e)), x;
	};
}
function jd(e, t) {
	let n = "shape-", r = "shape-points", i = "shape-radius", a = Qd(Nd(e, r), r);
	if (!(i in e)) throw Error(`Expected a number for ${i}`);
	let o = Pd(e, i, t), s = Nd(e, i), c = typeof s == "number" ? s : 5, l = "shape-radius2", u = Pd(e, l, t), d = Nd(e, l), f = typeof d == "number" ? d : void 0, p = Ed(e, n, t), m = Dd(e, n, t), h = Hd(e, "shape-scale", t), g = Bd(e, "shape-displacement", t), _ = Pd(e, "shape-rotation", t), v = Ld(e, "shape-rotate-with-view", t), y = new sd({
		points: a,
		radius: c,
		radius2: f,
		angle: Ud(e, "shape-angle"),
		declutterMode: Yd(e, "shape-declutter-mode")
	});
	return function(e) {
		return o && y.setRadius(o(e)), u && y.setRadius2(u(e)), p && y.setFill(p(e)), m && y.setStroke(m(e)), g && y.setDisplacement(g(e)), _ && y.setRotation(_(e)), v && y.setRotateWithView(v(e)), h && y.setScale(h(e)), y;
	};
}
function Md(e, t) {
	let n = "circle-", r = Ed(e, n, t), i = Dd(e, n, t), a = Pd(e, "circle-radius", t), o = Hd(e, "circle-scale", t), s = Bd(e, "circle-displacement", t), c = Pd(e, "circle-rotation", t), l = Ld(e, "circle-rotate-with-view", t), u = new cd({
		radius: 5,
		declutterMode: Yd(e, "circle-declutter-mode")
	});
	return function(e) {
		return a && u.setRadius(a(e)), r && u.setFill(r(e)), i && u.setStroke(i(e)), s && u.setDisplacement(s(e)), c && u.setRotation(c(e)), l && u.setRotateWithView(l(e)), o && u.setScale(o(e)), u;
	};
}
function Nd(e, t) {
	if (!(t in e)) return;
	let n = e[t];
	return n === void 0 ? void 0 : n;
}
function Pd(e, t, n) {
	let r = Nd(e, t);
	if (r === void 0) return;
	let i = pu(r, J, n);
	return function(e) {
		return Qd(i(e), t);
	};
}
function Fd(e, t, n) {
	let r = Nd(e, t);
	if (r === void 0) return null;
	let i = pu(r, kl, n);
	return function(e) {
		return Zd(i(e), t);
	};
}
function Id(e, t, n) {
	let r = Fd(e, t + "pattern-src", n), i = Vd(e, t + "pattern-offset", n), a = Vd(e, t + "pattern-size", n), o = Rd(e, t + "color", n);
	return function(e) {
		return r ? {
			src: r(e),
			offset: i ? i(e) : null,
			size: a ? a(e) : null,
			color: o ? o(e) : null
		} : null;
	};
}
function Ld(e, t, n) {
	let r = Nd(e, t);
	if (r === void 0) return null;
	let i = pu(r, Ol, n);
	return function(e) {
		let n = i(e);
		if (typeof n != "boolean") throw Error(`Expected a boolean for ${t}`);
		return n;
	};
}
function Rd(e, t, n) {
	let r = Nd(e, t);
	if (r === void 0) return null;
	let i = pu(r, Al, n);
	return function(e) {
		return $d(i(e), t);
	};
}
function zd(e, t, n) {
	let r = Nd(e, t);
	if (r === void 0) return null;
	if (Array.isArray(r) && (r.length === 0 || typeof r[0] != "string")) {
		let e = r.map((e, r) => {
			if (typeof e == "number") return () => e;
			let i = pu(e, J, n);
			return function(e) {
				return Qd(i(e), `${t}[${r}]`);
			};
		});
		return function(t) {
			let n = Array(e.length);
			for (let r = 0; r < e.length; ++r) n[r] = e[r](t);
			return n;
		};
	}
	let i = pu(r, jl, n);
	return function(e) {
		return Xd(i(e), t);
	};
}
function Bd(e, t, n) {
	let r = Nd(e, t);
	if (r === void 0) return null;
	let i = pu(r, jl, n);
	return function(e) {
		let n = Xd(i(e), t);
		if (n.length !== 2) throw Error(`Expected two numbers for ${t}`);
		return n;
	};
}
function Vd(e, t, n) {
	let r = Nd(e, t);
	if (r === void 0) return null;
	let i = pu(r, jl, n);
	return function(e) {
		return ef(i(e), t);
	};
}
function Hd(e, t, n) {
	let r = Nd(e, t);
	if (r === void 0) return null;
	let i = pu(r, jl | J, n);
	return function(e) {
		return tf(i(e), t);
	};
}
function Ud(e, t) {
	let n = Nd(e, t);
	if (n !== void 0) {
		if (typeof n != "number") throw Error(`Expected a number for ${t}`);
		return n;
	}
}
function Wd(e, t) {
	let n = Nd(e, t);
	if (n !== void 0) {
		if (typeof n == "number") return Pn(n);
		if (!Array.isArray(n) || n.length !== 2 || typeof n[0] != "number" || typeof n[1] != "number") throw Error(`Expected a number or size array for ${t}`);
		return n;
	}
}
function Gd(e, t) {
	let n = Nd(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		return n;
	}
}
function Kd(e, t) {
	let n = Nd(e, t);
	if (n !== void 0) {
		if (n !== "bottom-left" && n !== "bottom-right" && n !== "top-left" && n !== "top-right") throw Error(`Expected bottom-left, bottom-right, top-left, or top-right for ${t}`);
		return n;
	}
}
function qd(e, t) {
	let n = Nd(e, t);
	if (n !== void 0) {
		if (n !== "pixels" && n !== "fraction") throw Error(`Expected pixels or fraction for ${t}`);
		return n;
	}
}
function Jd(e, t) {
	let n = Nd(e, t);
	if (n !== void 0) return Xd(n, t);
}
function Yd(e, t) {
	let n = Nd(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		if (n !== "declutter" && n !== "obstacle" && n !== "none") throw Error(`Expected declutter, obstacle, or none for ${t}`);
		return n;
	}
}
function Xd(e, t) {
	if (!Array.isArray(e)) throw Error(`Expected an array for ${t}`);
	let n = e.length;
	for (let r = 0; r < n; ++r) if (typeof e[r] != "number") throw Error(`Expected an array of numbers for ${t}`);
	return e;
}
function Zd(e, t) {
	if (typeof e != "string") throw Error(`Expected a string for ${t}`);
	return e;
}
function Qd(e, t) {
	if (typeof e != "number") throw Error(`Expected a number for ${t}`);
	return e;
}
function $d(e, t) {
	if (typeof e == "string") return e;
	let n = Xd(e, t), r = n.length;
	if (r < 3 || r > 4) throw Error(`Expected a color with 3 or 4 values for ${t}`);
	return n;
}
function ef(e, t) {
	let n = Xd(e, t);
	if (n.length !== 2) throw Error(`Expected an array of two numbers for ${t}`);
	return n;
}
function tf(e, t) {
	return typeof e == "number" ? e : ef(e, t);
}
// node_modules/ol/layer/BaseVector.js
var nf = { RENDER_ORDER: "renderOrder" }, rf = class extends Lc {
	constructor(e) {
		e ||= {};
		let t = Object.assign({}, e);
		delete t.style, delete t.renderBuffer, delete t.updateWhileAnimating, delete t.updateWhileInteracting, super(t), this.declutter_ = e.declutter ? String(e.declutter) : void 0, this.renderBuffer_ = e.renderBuffer === void 0 ? 100 : e.renderBuffer, this.style_ = null, this.styleFunction_ = void 0, this.setStyle(e.style), this.updateWhileAnimating_ = e.updateWhileAnimating !== void 0 && e.updateWhileAnimating, this.updateWhileInteracting_ = e.updateWhileInteracting !== void 0 && e.updateWhileInteracting;
	}
	getDeclutter() {
		return this.declutter_;
	}
	getFeatures(e) {
		return super.getFeatures(e);
	}
	getRenderBuffer() {
		return this.renderBuffer_;
	}
	getRenderOrder() {
		return this.get(nf.RENDER_ORDER);
	}
	getStyle() {
		return this.style_;
	}
	getStyleFunction() {
		return this.styleFunction_;
	}
	getUpdateWhileAnimating() {
		return this.updateWhileAnimating_;
	}
	getUpdateWhileInteracting() {
		return this.updateWhileInteracting_;
	}
	renderDeclutter(e, t) {
		let n = this.getDeclutter();
		if (!n) return;
		e.declutter ||= {}, n in e.declutter || (e.declutter[n] = new Hc(9));
		let r = this.getRenderer();
		r && r.renderDeclutter(e, t);
	}
	setRenderOrder(e) {
		this.set(nf.RENDER_ORDER, e);
	}
	setStyle(e) {
		this.style_ = e === void 0 ? gd : e ?? null;
		let t = af(e);
		this.styleFunction_ = e === null || t === null ? void 0 : md(t), this.changed();
	}
	setDeclutter(e) {
		this.declutter_ = e ? String(e) : void 0, this.changed();
	}
};
function af(e) {
	if (e === void 0) return gd;
	if (!e) return null;
	if (typeof e == "function" || e instanceof pd) return e;
	if (Array.isArray(e) && e.length === 0) return [];
	if (Array.isArray(e) && e[0] instanceof pd) {
		let t = e.length, n = Array(t);
		for (let r = 0; r < t; ++r) {
			let t = e[r];
			if (!(t instanceof pd)) throw Error("Expected a list of style instances");
			n[r] = t;
		}
		return n;
	}
	return Cd(e);
}
// node_modules/ol/render/Event.js
var of = class extends cn {
	constructor(e, t, n, r) {
		super(e), this.inversePixelTransform = t, this.frameState = n, this.context = r ?? void 0;
	}
}, sf = class extends nn {
	constructor(e) {
		super(), this.map_ = e;
	}
	dispatchRenderEvent(e, t) {
		K();
	}
	calculateMatrices2D(e) {
		let t = e.viewState, n = e.coordinateToPixelTransform, r = e.pixelToCoordinateTransform;
		fr(n, e.size[0] / 2, e.size[1] / 2, 1 / t.resolution, -1 / t.resolution, -t.rotation, -t.center[0], -t.center[1]), bn(r, n);
	}
	forEachFeatureAtCoordinate(e, t, n, r, i, a, o, s) {
		let c, l = t.viewState;
		function u(e, t, n, r) {
			return i.call(a, t, e ? n : null, r);
		}
		let d = l.projection, f = Un(e.slice(), d), p = [[0, 0]];
		if (d.canWrapX() && r) {
			let e = d.getExtent(), t = Cr(e);
			p.push([-t, 0], [t, 0]);
		}
		let m = t.layerStatesArray, h = m.length, g = [], _ = [];
		for (let r = 0; r < p.length; r++) for (let i = h - 1; i >= 0; --i) {
			let a = m[i], d = a.layer;
			if (d.hasRenderer() && Rc(a, l) && o.call(s, d)) {
				let i = d.getRenderer(), o = d.getSource();
				if (i && o) {
					let s = o.getWrapX() ? f : e, l = u.bind(null, a.managed);
					_[0] = s[0] + p[r][0], _[1] = s[1] + p[r][1], c = i.forEachFeatureAtCoordinate(_, t, n, l, g);
				}
				if (c) return c;
			}
		}
		if (g.length === 0) return;
		let v = 1 / g.length;
		return g.forEach((e, t) => e.distanceSq += t * v), g.sort((e, t) => e.distanceSq - t.distanceSq), g.some((e) => c = e.callback(e.feature, e.layer, e.geometry)), c;
	}
	hasFeatureAtCoordinate(e, t, n, r, i, a) {
		return this.forEachFeatureAtCoordinate(e, t, n, r, xn, this, i, a) !== void 0;
	}
	getMap() {
		return this.map_;
	}
	renderFrame(e) {
		K();
	}
	scheduleExpireIconCache(e) {
		ju.canExpireCache() && e.postRenderFunctions.push(cf);
	}
};
function cf(e, t) {
	ju.expire();
}
// node_modules/ol/renderer/Composite.js
var lf = class extends sf {
	constructor(e) {
		super(e), this.fontChangeListenerKey_ = H(Ku, gn.PROPERTYCHANGE, e.redrawText, e), this.element_ = wn ? ir() : document.createElement("div");
		let t = this.element_.style;
		t.position = "absolute", t.width = "100%", t.height = "100%", t.zIndex = "0", this.element_.className = Ls + " ol-layers";
		let n = e.getViewport();
		n && n.insertBefore(this.element_, n.firstChild || null), this.children_ = [], this.renderedVisible_ = !0;
	}
	dispatchRenderEvent(e, t) {
		let n = this.getMap();
		if (n.hasListener(e)) {
			let r = new of(e, void 0, t);
			n.dispatchEvent(r);
		}
	}
	disposeInternal() {
		On(this.fontChangeListenerKey_), this.element_.remove(), super.disposeInternal();
	}
	renderFrame(e) {
		if (!e) {
			this.renderedVisible_ &&= (this.element_.style.display = "none", !1);
			return;
		}
		this.calculateMatrices2D(e), this.dispatchRenderEvent(Ic.PRECOMPOSE, e);
		let t = e.layerStatesArray.sort((e, t) => e.zIndex - t.zIndex);
		t.some((e) => e.layer instanceof rf && e.layer.getDeclutter()) && (e.declutter = {});
		let n = e.viewState;
		this.children_.length = 0;
		let r = this.getMap().getTargetElement(), i;
		qn(r) && (i = r.getContext("2d"), i.setTransform(1, 0, 0, 1, 0, 0), i.clearRect(0, 0, r.width, r.height));
		let a = [], o = i ? r : null;
		for (let r = 0, i = t.length; r < i; ++r) {
			let i = t[r];
			e.layerIndex = r;
			let s = i.layer, c = s.getSourceState();
			if (!Rc(i, n) || c != "ready" && c != "undefined") {
				s.unrender();
				continue;
			}
			let l = s.render(e, o);
			l && (l !== o && (this.children_.push(l), o = l), a.push(i));
		}
		if (this.declutter(e, a), Yn(this.element_, this.children_), i) for (let e of this.children_) {
			let t = e.firstElementChild || e, n = e.style.backgroundColor;
			if (n && (!qn(t) || t.width > 0) && (i.fillStyle = n, i.fillRect(0, 0, i.canvas.width, i.canvas.height)), !qn(t) || t.width === 0) continue;
			i.save();
			let r = e.style.opacity || t.style.opacity;
			i.globalAlpha = r === "" ? 1 : Number(r);
			let a = t.style.transform;
			if (a) i.transform(...on(a));
			else {
				let e = parseFloat(t.style.width) / t.width, n = parseFloat(t.style.height) / t.height;
				i.transform(e, 0, 0, n, 0, 0);
			}
			i.drawImage(t, 0, 0), i.restore();
		}
		this.dispatchRenderEvent(Ic.POSTCOMPOSE, e), this.renderedVisible_ ||= (this.element_.style.display = "", !0), this.scheduleExpireIconCache(e);
	}
	declutter(e, t) {
		if (e.declutter) {
			for (let n = t.length - 1; n >= 0; --n) {
				let r = t[n], i = r.layer;
				i.getDeclutter() && i.renderDeclutter(e, r);
			}
			t.forEach((t) => t.layer?.renderDeferred(e));
		}
	}
};
// node_modules/ol/Map.js
function uf(e) {
	e instanceof Lc ? e.setMapInternal(null) : e instanceof Fc && e.getLayers().forEach(uf);
}
function df(e, t) {
	if (e instanceof Lc) e.setMapInternal(t);
	else if (e instanceof Fc) {
		let n = e.getLayers().getArray();
		for (let e = 0, r = n.length; e < r; ++e) df(n[e], t);
	}
}
var ff = class extends an {
	constructor(e) {
		super(), e ||= {}, this.on, this.once, this.un;
		let t = pf(e);
		this.renderComplete_ = !1, this.loaded_ = !0, this.boundHandleBrowserEvent_ = this.handleBrowserEvent.bind(this), this.ctrlKey_ = !1, this.boundHandleCtrlKey_ = this.handleCtrlKey_.bind(this), this.maxTilesLoading_ = e.maxTilesLoading === void 0 ? 16 : e.maxTilesLoading, this.pixelRatio_ = e.pixelRatio === void 0 ? dr : e.pixelRatio, this.postRenderTimeoutHandle_, this.animationDelayKey_, this.animationDelay_ = this.animationDelay_.bind(this), this.coordinateToPixelTransform_ = Tn(), this.pixelToCoordinateTransform_ = Tn(), this.frameIndex_ = 0, this.frameState_ = null, this.previousExtent_ = null, this.viewPropertyListenerKey_ = null, this.viewChangeListenerKey_ = null, this.layerGroupPropertyListenerKeys_ = null, this.viewport_, this.overlayContainer_, this.overlayContainerStopEvent_, wn || (this.viewport_ = document.createElement("div"), this.viewport_.className = "ol-viewport" + ("ontouchstart" in window ? " ol-touch" : ""), this.viewport_.style.position = "relative", this.viewport_.style.overflow = "hidden", this.viewport_.style.width = "100%", this.viewport_.style.height = "100%", this.overlayContainer_ = document.createElement("div"), this.overlayContainer_.style.position = "absolute", this.overlayContainer_.style.zIndex = "0", this.overlayContainer_.style.width = "100%", this.overlayContainer_.style.height = "100%", this.overlayContainer_.style.pointerEvents = "none", this.overlayContainer_.className = "ol-overlaycontainer", this.viewport_.appendChild(this.overlayContainer_), this.overlayContainerStopEvent_ = document.createElement("div"), this.overlayContainerStopEvent_.style.position = "absolute", this.overlayContainerStopEvent_.style.zIndex = "0", this.overlayContainerStopEvent_.style.width = "100%", this.overlayContainerStopEvent_.style.height = "100%", this.overlayContainerStopEvent_.style.pointerEvents = "none", this.overlayContainerStopEvent_.className = "ol-overlaycontainer-stopevent", this.viewport_.appendChild(this.overlayContainerStopEvent_)), this.mapBrowserEventHandler_ = null, this.moveTolerance_ = e.moveTolerance, this.keyboardEventTarget_ = t.keyboardEventTarget, this.targetChangeHandlerKeys_ = null, this.targetElement_ = null, wn || (this.resizeObserver_ = new ResizeObserver(() => this.updateSize())), this.controls = t.controls || (wn ? new co() : Js()), this.interactions = t.interactions || (wn ? new co() : Ac({ onFocusOnly: !0 })), this.overlays_ = t.overlays, this.overlayIdIndex_ = {}, this.renderer_ = null, this.postRenderFunctions_ = [], this.tileQueue_ = new yo(this.getTilePriority.bind(this), this.handleTileChange_.bind(this)), this.addChangeListener(go.LAYERGROUP, this.handleLayerGroupChanged_), this.addChangeListener(go.VIEW, this.handleViewChanged_), this.addChangeListener(go.SIZE, this.handleSizeChanged_), this.addChangeListener(go.TARGET, this.handleTargetChanged_), this.setProperties(t.values);
		let n = this;
		e.view && !(e.view instanceof Os) && e.view.then(function(e) {
			n.setView(new Os(e));
		}), this.controls.addEventListener(ao.ADD, ((e) => {
			e.element.setMap(this);
		})), this.controls.addEventListener(ao.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.interactions.addEventListener(ao.ADD, ((e) => {
			e.element.setMap(this);
		})), this.interactions.addEventListener(ao.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.overlays_.addEventListener(ao.ADD, ((e) => {
			this.addOverlayInternal_(e.element);
		})), this.overlays_.addEventListener(ao.REMOVE, ((e) => {
			let t = e.element.getId();
			t !== void 0 && delete this.overlayIdIndex_[t.toString()], e.element.setMap(null);
		})), this.controls.forEach((e) => {
			e.setMap(this);
		}), this.interactions.forEach((e) => {
			e.setMap(this);
		}), this.overlays_.forEach(this.addOverlayInternal_.bind(this));
	}
	addControl(e) {
		this.getControls().push(e);
	}
	addInteraction(e) {
		this.getInteractions().push(e);
	}
	addLayer(e) {
		this.getLayerGroup().getLayers().push(e);
	}
	handleLayerAdd_(e) {
		df(e.layer, this);
	}
	addOverlay(e) {
		this.getOverlays().push(e);
	}
	addOverlayInternal_(e) {
		let t = e.getId();
		t !== void 0 && (this.overlayIdIndex_[t.toString()] = e), e.setMap(this);
	}
	disposeInternal() {
		this.controls.clear(), this.interactions.clear(), this.overlays_.clear(), this.resizeObserver_?.disconnect(), this.setTarget(null), super.disposeInternal();
	}
	forEachFeatureAtPixel(e, t, n) {
		if (!this.frameState_ || !this.renderer_) return;
		let r = this.getCoordinateFromPixelInternal(e);
		n = n === void 0 ? {} : n;
		let i = n.hitTolerance === void 0 ? 0 : n.hitTolerance, a = n.layerFilter === void 0 ? xn : n.layerFilter, o = n.checkWrapped !== !1;
		return this.renderer_.forEachFeatureAtCoordinate(r, this.frameState_, i, o, t, null, a, null);
	}
	getFeaturesAtPixel(e, t) {
		let n = [];
		return this.forEachFeatureAtPixel(e, function(e) {
			n.push(e);
		}, t), n;
	}
	getAllLayers() {
		let e = [];
		function t(n) {
			n.forEach(function(n) {
				n instanceof Fc ? t(n.getLayers()) : e.push(n);
			});
		}
		return t(this.getLayers()), e;
	}
	hasFeatureAtPixel(e, t) {
		if (!this.frameState_ || !this.renderer_) return !1;
		let n = this.getCoordinateFromPixelInternal(e);
		t = t === void 0 ? {} : t;
		let r = t.layerFilter === void 0 ? xn : t.layerFilter, i = t.hitTolerance === void 0 ? 0 : t.hitTolerance, a = t.checkWrapped !== !1;
		return this.renderer_.hasFeatureAtCoordinate(n, this.frameState_, i, a, r, null);
	}
	getEventCoordinate(e) {
		return this.getCoordinateFromPixel(this.getEventPixel(e));
	}
	getEventCoordinateInternal(e) {
		return this.getCoordinateFromPixelInternal(this.getEventPixel(e));
	}
	getEventPixel(e) {
		let t = this.viewport_.getBoundingClientRect(), n = this.getSize(), r = t.width / n[0], i = t.height / n[1], a = "changedTouches" in e ? e.changedTouches[0] : e;
		return [(a.clientX - t.left) / r, (a.clientY - t.top) / i];
	}
	getTarget() {
		return this.get(go.TARGET);
	}
	getTargetElement() {
		return this.targetElement_;
	}
	getCoordinateFromPixel(e, t) {
		let n = fn(this.getCoordinateFromPixelInternal(e), this.getView().getProjection());
		if (t?.wrapX && n) {
			let e = kn() || this.getView().getProjection();
			Un(n, e);
		}
		return n;
	}
	getCoordinateFromPixelInternal(e) {
		let t = this.frameState_;
		return t ? rn(t.pixelToCoordinateTransform, e.slice()) : null;
	}
	getControls() {
		return this.controls;
	}
	getOverlays() {
		return this.overlays_;
	}
	getOverlayById(e) {
		let t = this.overlayIdIndex_[e.toString()];
		return t === void 0 ? null : t;
	}
	getInteractions() {
		return this.interactions;
	}
	getLayerGroup() {
		return this.get(go.LAYERGROUP);
	}
	setLayers(e) {
		let t = this.getLayerGroup();
		if (e instanceof co) {
			t.setLayers(e);
			return;
		}
		let n = t.getLayers();
		n.clear(), n.extend(e);
	}
	getLayers() {
		return this.getLayerGroup().getLayers();
	}
	updateRenderComplete_() {
		this.renderComplete_ = (this.hasListener(ho.LOADSTART) || this.hasListener(ho.LOADEND) || this.hasListener(Ic.RENDERCOMPLETE)) && !this.tileQueue_.getTilesLoading() && !this.tileQueue_.getCount() && !this.getLoadingOrNotReady();
	}
	getLoadingOrNotReady() {
		let e = this.getLayerGroup().getLayerStatesArray();
		for (let t = 0, n = e.length; t < n; ++t) {
			let n = e[t];
			if (!n.visible) continue;
			let r = n.layer.getRenderer();
			if (r && !r.ready) return !0;
			let i = n.layer.getSource();
			if (i && i.loading) return !0;
		}
		return !1;
	}
	getPixelFromCoordinate(e, t) {
		let n = this.getView().getProjection(), r = ln(e, n);
		return t?.wrapX && this.frameState_ && (r = Fn(r.slice(), n, this.frameState_.viewState.center[0])), this.getPixelFromCoordinateInternal(r);
	}
	getPixelFromCoordinateInternal(e) {
		let t = this.frameState_;
		return t ? rn(t.coordinateToPixelTransform, e.slice(0, 2)) : null;
	}
	getPixelRatio() {
		return this.pixelRatio_;
	}
	setPixelRatio(e) {
		this.pixelRatio_ !== e && (this.pixelRatio_ = e, this.render());
	}
	getRenderer() {
		return this.renderer_;
	}
	getSize() {
		return this.get(go.SIZE);
	}
	getView() {
		return this.get(go.VIEW);
	}
	getViewport() {
		return this.viewport_;
	}
	getOverlayContainer() {
		return this.overlayContainer_;
	}
	getOverlayContainerStopEvent() {
		return this.overlayContainerStopEvent_;
	}
	getOwnerDocument() {
		let e = this.getTargetElement();
		return e ? e.ownerDocument : document;
	}
	getTilePriority(e, t, n, r) {
		return bo(this.frameState_, e, t, n, r);
	}
	handleBrowserEvent(e, t) {
		t ||= e.type;
		let n = new uo(t, this, e);
		this.handleMapBrowserEvent(n);
	}
	handleCtrlKey_(e) {
		let t = e;
		this.ctrlKey_ = t.key === "Control" ? t.type === W.KEYDOWN : t.ctrlKey;
	}
	handleMapBrowserEvent(e) {
		if (e.originalEvent.ctrlKey === !1 && (this.ctrlKey_ = !1), e.ctrlKey = this.ctrlKey_, !this.frameState_) return;
		let t = e.originalEvent, n = t.type;
		if (n === po.POINTERDOWN || n === W.WHEEL || n === W.KEYDOWN) {
			let e = this.getOwnerDocument(), n = this.viewport_.getRootNode ? this.viewport_.getRootNode() : e, r = t.target, i = n instanceof ShadowRoot ? n.host === r ? n.host.ownerDocument : n : n === e ? e.documentElement : n;
			if (this.overlayContainerStopEvent_.contains(r) || !i.contains(r)) return;
		}
		if (e.frameState = this.frameState_, this.dispatchEvent(e) !== !1) {
			let t = this.getInteractions().getArray().slice();
			for (let n = t.length - 1; n >= 0; n--) {
				let r = t[n];
				if (r.getMap() === this && r.getActive() && this.getTargetElement() && (!r.handleEvent(e) || e.propagationStopped)) break;
			}
		}
	}
	handlePostRender() {
		let e = this.frameState_, t = this.tileQueue_;
		if (!t.isEmpty()) {
			let n = this.maxTilesLoading_, r = n, i = e ? e.viewHints : void 0;
			if (i && (i[xo.ANIMATING] || i[xo.INTERACTING])) {
				let t = Date.now() - e.time > 8;
				n = t ? 0 : 8, r = t ? 0 : 2;
			}
			if (t.getTilesLoading() < n) {
				let e = t.getCount();
				t.reprioritize(), t.getCount() < e && this.updateRenderComplete_(), t.loadMoreTiles(n, r);
			}
		}
		e && this.renderer_ && !e.animate && (this.renderComplete_ ? (this.hasListener(Ic.RENDERCOMPLETE) && this.renderer_.dispatchRenderEvent(Ic.RENDERCOMPLETE, e), this.loaded_ === !1 && (this.loaded_ = !0, this.dispatchEvent(new lo(ho.LOADEND, this, e)))) : this.loaded_ === !0 && (this.loaded_ = !1, this.dispatchEvent(new lo(ho.LOADSTART, this, e))));
		let n = this.postRenderFunctions_;
		if (e) for (let t = 0, r = n.length; t < r; ++t) n[t](this, e);
		n.length = 0;
	}
	handleSizeChanged_() {
		this.getView() && !this.getView().getAnimating() && this.getView().resolveConstraints(0), this.render();
	}
	handleTargetChanged_() {
		if (this.mapBrowserEventHandler_) {
			let e = this.targetChangeHandlerKeys_;
			for (let t = 0, n = e.length; t < n; ++t) On(e[t]);
			this.targetChangeHandlerKeys_ = null;
			let t = this.getOwnerDocument();
			t.removeEventListener(W.KEYDOWN, this.boundHandleCtrlKey_, !0), t.removeEventListener(W.KEYUP, this.boundHandleCtrlKey_, !0), this.ctrlKey_ = !1, this.viewport_.removeEventListener(W.CONTEXTMENU, this.boundHandleBrowserEvent_), this.viewport_.removeEventListener(W.WHEEL, this.boundHandleBrowserEvent_), this.mapBrowserEventHandler_.dispose(), this.mapBrowserEventHandler_ = null, this.viewport_.remove();
		}
		if (this.targetElement_ && !qn(this.targetElement_)) {
			this.resizeObserver_?.unobserve(this.targetElement_);
			let e = this.targetElement_.getRootNode();
			e instanceof ShadowRoot && this.resizeObserver_.unobserve(e.host), this.setSize(void 0);
		}
		let e = this.getTarget(), t = typeof e == "string" ? document.getElementById(e) : e;
		if (this.targetElement_ = t, !t) this.renderer_ &&= (clearTimeout(this.postRenderTimeoutHandle_), this.postRenderTimeoutHandle_ = void 0, this.postRenderFunctions_.length = 0, this.renderer_.dispose(), null), this.animationDelayKey_ &&= (cancelAnimationFrame(this.animationDelayKey_), void 0);
		else {
			if (qn(t) || t.appendChild(this.viewport_), this.renderer_ ||= new lf(this), !qn(t)) {
				this.mapBrowserEventHandler_ = new mo(this, this.moveTolerance_);
				for (let e in fo) this.mapBrowserEventHandler_.addEventListener(fo[e], this.handleMapBrowserEvent.bind(this));
				this.viewport_.addEventListener(W.CONTEXTMENU, this.boundHandleBrowserEvent_, !1), this.viewport_.addEventListener(W.WHEEL, this.boundHandleBrowserEvent_, G ? { passive: !1 } : !1);
				let e = this.getOwnerDocument();
				e.addEventListener(W.KEYDOWN, this.boundHandleCtrlKey_, !0), e.addEventListener(W.KEYUP, this.boundHandleCtrlKey_, !0);
				let n;
				if (this.keyboardEventTarget_) n = this.keyboardEventTarget_;
				else {
					let e = t.getRootNode();
					n = e instanceof ShadowRoot ? e.host : t;
				}
				if (this.targetChangeHandlerKeys_ = [H(n, W.KEYDOWN, this.handleBrowserEvent, this), H(n, W.KEYPRESS, this.handleBrowserEvent, this)], !qn(t)) {
					let e = t.getRootNode();
					e instanceof ShadowRoot && this.resizeObserver_.observe(e.host), this.resizeObserver_?.observe(t);
				}
			}
			this.updateSize();
		}
	}
	handleTileChange_() {
		this.render();
	}
	handleViewPropertyChanged_() {
		this.render();
	}
	handleViewChanged_() {
		this.viewPropertyListenerKey_ &&= (On(this.viewPropertyListenerKey_), null), this.viewChangeListenerKey_ &&= (On(this.viewChangeListenerKey_), null);
		let e = this.getView();
		e && (this.updateViewportSize_(this.getSize()), this.viewPropertyListenerKey_ = H(e, gn.PROPERTYCHANGE, this.handleViewPropertyChanged_, this), this.viewChangeListenerKey_ = H(e, W.CHANGE, this.handleViewPropertyChanged_, this), e.resolveConstraints(0)), this.render();
	}
	handleLayerGroupChanged_() {
		this.layerGroupPropertyListenerKeys_ &&= (this.layerGroupPropertyListenerKeys_.forEach(On), null);
		let e = this.getLayerGroup();
		e && (this.handleLayerAdd_(new Nc("addlayer", e)), this.layerGroupPropertyListenerKeys_ = [
			H(e, gn.PROPERTYCHANGE, this.render, this),
			H(e, W.CHANGE, this.render, this),
			H(e, "addlayer", this.handleLayerAdd_, this),
			H(e, "removelayer", this.handleLayerRemove_, this)
		]), this.render();
	}
	isRendered() {
		return !!this.frameState_;
	}
	animationDelay_() {
		this.animationDelayKey_ = void 0, this.renderFrame_(Date.now());
	}
	renderSync() {
		this.animationDelayKey_ && cancelAnimationFrame(this.animationDelayKey_), this.animationDelay_();
	}
	redrawText() {
		if (!this.frameState_) return;
		let e = this.frameState_.layerStatesArray;
		for (let t = 0, n = e.length; t < n; ++t) {
			let n = e[t].layer;
			n.hasRenderer() && n.getRenderer().handleFontsChanged();
		}
	}
	render() {
		this.renderer_ && this.animationDelayKey_ === void 0 && (this.animationDelayKey_ = requestAnimationFrame(this.animationDelay_));
	}
	removeControl(e) {
		return this.getControls().remove(e);
	}
	removeInteraction(e) {
		return this.getInteractions().remove(e);
	}
	removeLayer(e) {
		return this.getLayerGroup().getLayers().remove(e);
	}
	handleLayerRemove_(e) {
		uf(e.layer);
	}
	removeOverlay(e) {
		return this.getOverlays().remove(e);
	}
	renderFrame_(e) {
		let t = this.getSize(), n = this.getView(), r = this.frameState_, i = null;
		if (t !== void 0 && nr(t) && n && n.isDef()) {
			let r = n.getHints(this.frameState_ ? this.frameState_.viewHints : void 0), a = n.getState();
			if (i = {
				animate: !1,
				coordinateToPixelTransform: this.coordinateToPixelTransform_,
				declutter: null,
				extent: yr(a.center, a.resolution, a.rotation, t),
				index: this.frameIndex_++,
				layerIndex: 0,
				layerStatesArray: this.getLayerGroup().getLayerStatesArray(),
				pixelRatio: this.pixelRatio_,
				pixelToCoordinateTransform: this.pixelToCoordinateTransform_,
				postRenderFunctions: [],
				size: t,
				tileQueue: this.tileQueue_,
				time: e,
				usedTiles: {},
				viewState: a,
				viewHints: r,
				wantedTiles: {},
				mapId: xr(this),
				renderTargets: {}
			}, a.nextCenter && a.nextResolution) {
				let e = isNaN(a.nextRotation) ? a.rotation : a.nextRotation;
				i.nextExtent = yr(a.nextCenter, a.nextResolution, e, t);
			}
		}
		this.frameState_ = i, this.renderer_.renderFrame(i), i && (i.animate && this.render(), Array.prototype.push.apply(this.postRenderFunctions_, i.postRenderFunctions), r && (this.previousExtent_ && (br(this.previousExtent_) || kr(i.extent, this.previousExtent_)) || (this.dispatchEvent(new lo(ho.MOVESTART, this, r)), this.previousExtent_ = Or(this.previousExtent_))), this.previousExtent_ && !i.viewHints[xo.ANIMATING] && !i.viewHints[xo.INTERACTING] && !kr(i.extent, this.previousExtent_) && (this.dispatchEvent(new lo(ho.MOVEEND, this, i)), Ar(i.extent, this.previousExtent_))), this.dispatchEvent(new lo(ho.POSTRENDER, this, i)), this.updateRenderComplete_(), this.postRenderTimeoutHandle_ ||= setTimeout(() => {
			this.postRenderTimeoutHandle_ = void 0, this.handlePostRender();
		}, 0);
	}
	setLayerGroup(e) {
		let t = this.getLayerGroup();
		t && this.handleLayerRemove_(new Nc("removelayer", t)), this.set(go.LAYERGROUP, e);
	}
	setSize(e) {
		this.set(go.SIZE, e);
	}
	setTarget(e) {
		this.set(go.TARGET, e);
	}
	setView(e) {
		if (!e || e instanceof Os) {
			this.set(go.VIEW, e);
			return;
		}
		this.set(go.VIEW, new Os());
		let t = this;
		e.then(function(e) {
			t.setView(new Os(e));
		});
	}
	updateSize() {
		let e = this.getTargetElement(), t;
		if (e) {
			let n, r;
			if (qn(e)) {
				let t = e.getContext("2d").getTransform();
				n = e.width / t.a, r = e.height / t.d;
			} else {
				let t = getComputedStyle(e);
				n = e.offsetWidth - parseFloat(t.borderLeftWidth) - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight) - parseFloat(t.borderRightWidth), r = e.offsetHeight - parseFloat(t.borderTopWidth) - parseFloat(t.paddingTop) - parseFloat(t.paddingBottom) - parseFloat(t.borderBottomWidth);
			}
			!isNaN(n) && !isNaN(r) && (t = [Math.max(0, n), Math.max(0, r)], !nr(t) && (e.offsetWidth || e.offsetHeight || e.getClientRects().length) && U("No map visible because the map container's width or height are 0."));
		}
		let n = this.getSize();
		!t || n && un(t, n) || (this.updateViewportSize_(t), this.setSize(t));
	}
	updateViewportSize_(e) {
		let t = this.getView();
		t && t.setViewportSize(e);
	}
};
function pf(e) {
	let t = null;
	e.keyboardEventTarget !== void 0 && (t = typeof e.keyboardEventTarget == "string" ? document.getElementById(e.keyboardEventTarget) : e.keyboardEventTarget);
	let n = {}, r = e.layers && typeof e.layers.getLayers == "function" ? e.layers : new Fc({ layers: e.layers });
	n[go.LAYERGROUP] = r, n[go.TARGET] = e.target, n[go.VIEW] = e.view instanceof Os ? e.view : new Os();
	let i;
	e.controls !== void 0 && (Array.isArray(e.controls) ? i = new co(e.controls.slice()) : (Bn(typeof e.controls.getArray == "function", "Expected `controls` to be an array or an `ol/Collection.js`"), i = e.controls));
	let a;
	e.interactions !== void 0 && (Array.isArray(e.interactions) ? a = new co(e.interactions.slice()) : (Bn(typeof e.interactions.getArray == "function", "Expected `interactions` to be an array or an `ol/Collection.js`"), a = e.interactions));
	let o;
	return e.overlays === void 0 ? o = new co() : Array.isArray(e.overlays) ? o = new co(e.overlays.slice()) : (Bn(typeof e.overlays.getArray == "function", "Expected `overlays` to be an array or an `ol/Collection.js`"), o = e.overlays), {
		controls: i,
		interactions: a,
		keyboardEventTarget: t,
		overlays: o,
		values: n
	};
}
// node_modules/ol/Overlay.js
var mf = {
	ELEMENT: "element",
	MAP: "map",
	OFFSET: "offset",
	POSITION: "position",
	POSITIONING: "positioning"
}, hf = class extends an {
	constructor(e) {
		super(), this.on, this.once, this.un, this.options = e, this.id = e.id, this.insertFirst = e.insertFirst === void 0 || e.insertFirst, this.stopEvent = e.stopEvent === void 0 || e.stopEvent, this.element = document.createElement("div"), this.element.className = e.className === void 0 ? "ol-overlay-container " + Is : e.className, this.element.style.position = "absolute", this.element.style.pointerEvents = "auto", this.autoPan = e.autoPan === !0 ? {} : e.autoPan || void 0, this.rendered = {
			transform_: "",
			visible: !0
		}, this.mapPostrenderListenerKey = null, this.addChangeListener(mf.ELEMENT, this.handleElementChanged), this.addChangeListener(mf.MAP, this.handleMapChanged), this.addChangeListener(mf.OFFSET, this.handleOffsetChanged), this.addChangeListener(mf.POSITION, this.handlePositionChanged), this.addChangeListener(mf.POSITIONING, this.handlePositioningChanged), e.element !== void 0 && this.setElement(e.element), this.setOffset(e.offset === void 0 ? [0, 0] : e.offset), this.setPositioning(e.positioning || "top-left"), e.position !== void 0 && this.setPosition(e.position);
	}
	getElement() {
		return this.get(mf.ELEMENT);
	}
	getId() {
		return this.id;
	}
	getMap() {
		return this.get(mf.MAP) || null;
	}
	getOffset() {
		return this.get(mf.OFFSET);
	}
	getPosition() {
		return this.get(mf.POSITION);
	}
	getPositioning() {
		return this.get(mf.POSITIONING);
	}
	handleElementChanged() {
		$n(this.element);
		let e = this.getElement();
		e && this.element.appendChild(e);
	}
	handleMapChanged() {
		this.mapPostrenderListenerKey &&= (this.element?.remove(), On(this.mapPostrenderListenerKey), null);
		let e = this.getMap();
		if (e) {
			this.mapPostrenderListenerKey = H(e, ho.POSTRENDER, this.render, this), this.updatePixelPosition();
			let t = this.stopEvent ? e.getOverlayContainerStopEvent() : e.getOverlayContainer();
			t && (this.insertFirst ? t.insertBefore(this.element, t.childNodes[0] || null) : t.appendChild(this.element)), this.performAutoPan();
		}
	}
	render() {
		this.updatePixelPosition();
	}
	handleOffsetChanged() {
		this.updatePixelPosition();
	}
	handlePositionChanged() {
		this.updatePixelPosition(), this.performAutoPan();
	}
	handlePositioningChanged() {
		this.updatePixelPosition();
	}
	setElement(e) {
		this.set(mf.ELEMENT, e);
	}
	setMap(e) {
		this.set(mf.MAP, e);
	}
	setOffset(e) {
		this.set(mf.OFFSET, e);
	}
	setPosition(e) {
		this.set(mf.POSITION, e);
	}
	performAutoPan() {
		this.autoPan && this.panIntoView(this.autoPan);
	}
	panIntoView(e) {
		let t = this.getMap();
		if (!t || !t.getTargetElement() || !this.get(mf.POSITION)) return;
		let n = t.getSize(), r = this.getElement();
		if (!n || !r) return;
		let i = t.getTargetElement();
		if (!i) return;
		let a = this.getRect(i, n), o = this.getRect(r, [Ln(r), cr(r)]);
		e ||= {};
		let s = e.margin === void 0 ? 20 : e.margin;
		if (!Nr(a, o)) {
			let n = o[0] - a[0], r = a[2] - o[2], i = o[1] - a[1], c = a[3] - o[3], l = [0, 0];
			if (n < 0 ? l[0] = n - s : r < 0 && (l[0] = Math.abs(r) + s), i < 0 ? l[1] = i - s : c < 0 && (l[1] = Math.abs(c) + s), l[0] !== 0 || l[1] !== 0) {
				let n = t.getView().getCenterInternal(), r = t.getPixelFromCoordinateInternal(n);
				if (!r) return;
				let i = [r[0] + l[0], r[1] + l[1]], a = e.animation || {};
				t.getView().animateInternal({
					center: t.getCoordinateFromPixelInternal(i),
					duration: a.duration,
					easing: a.easing
				});
			}
		}
	}
	getRect(e, t) {
		let n = e.getBoundingClientRect(), r = n.left + window.pageXOffset, i = n.top + window.pageYOffset;
		return [
			r,
			i,
			r + t[0],
			i + t[1]
		];
	}
	setPositioning(e) {
		this.set(mf.POSITIONING, e);
	}
	setVisible(e) {
		this.rendered.visible !== e && (this.element.style.display = e ? "" : "none", this.rendered.visible = e);
	}
	updatePixelPosition() {
		let e = this.getMap(), t = this.getPosition();
		if (!e || !e.isRendered() || !t) {
			this.setVisible(!1);
			return;
		}
		let n = e.getPixelFromCoordinate(t, { wrapX: !0 }), r = e.getSize();
		this.updateRenderedPosition(n, r);
	}
	updateRenderedPosition(e, t) {
		let n = this.element.style, r = this.getOffset(), i = this.getPositioning();
		this.setVisible(!0);
		let a = `${e[0] + r[0]}px`, o = `${e[1] + r[1]}px`, s = "0%", c = "0%";
		i == "bottom-right" || i == "center-right" || i == "top-right" ? s = "-100%" : (i == "bottom-center" || i == "center-center" || i == "top-center") && (s = "-50%"), i == "bottom-left" || i == "bottom-center" || i == "bottom-right" ? c = "-100%" : (i == "center-left" || i == "center-center" || i == "center-right") && (c = "-50%");
		let l = `translate(${s}, ${c}) translate(${a}, ${o})`;
		this.rendered.transform_ != l && (this.rendered.transform_ = l, n.transform = l);
	}
	getOptions() {
		return this.options;
	}
}, gf = new hn({
	code: "trpg-scene",
	units: "pixels"
}), _f = (e) => [e.x, -e.y], vf = (e) => ({
	x: e[0],
	y: -e[1]
}), yf = (e) => [
	e.minX,
	-e.maxY,
	e.maxX,
	-e.minY
], bf = 250, xf = (e) => new Os({
	projection: gf,
	center: e.center ?? [0, 0],
	resolution: e.resolution ?? 1,
	enableRotation: !1,
	constrainResolution: !1,
	smoothResolutionConstraint: !1,
	minResolution: 2 ** -(e.max ?? 20),
	maxResolution: 2 ** -(e.min ?? -20),
	...e.within ? {
		extent: yf(e.within),
		constrainOnlyCenter: !0,
		smoothExtentConstraint: !0
	} : {}
});
function Sf(e, t) {
	e.tabIndex = 0;
	let n = new ff({
		target: e,
		keyboardEventTarget: e,
		controls: [],
		view: xf({}),
		moveTolerance: 3,
		interactions: Ac({
			altShiftDragRotate: !1,
			pinchRotate: !1,
			doubleClickZoom: !1,
			mouseWheelZoom: !1,
			shiftDragZoom: !1,
			dragPan: !1,
			keyboard: !1
		})
	}), r = new mc({ kinetic: new io(-.005, .05, 100) });
	n.addInteraction(r), n.addInteraction(new Sc({ condition: (e) => t() && oc(e) && !Lf() })), n.addInteraction(new Cc({ condition: (e) => t() && !e.originalEvent.ctrlKey && !e.originalEvent.metaKey }));
	let i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), o = -20, s = 20, c = -20, l = null, u = {
		min: -20,
		max: 20
	}, d = () => n.getView(), f = () => {
		let t = n.getSize();
		return t ? {
			w: t[0],
			h: t[1]
		} : {
			w: e.clientWidth,
			h: e.clientHeight
		};
	}, p = () => -Math.log2(d().getResolution() ?? 1), m = () => vf(d().getCenter() ?? [0, 0]), h = () => {
		let { w: e, h: t } = f(), n = 2 ** p(), r = m();
		return {
			k: n,
			ox: e / 2 - r.x * n,
			oy: t / 2 - r.y * n,
			w: e,
			h: t
		};
	}, g = (e) => Math.min(s, Math.max(o, e)), _ = (e) => {
		let t = h();
		return {
			x: t.ox + e.x * t.k,
			y: t.oy + e.y * t.k
		};
	}, v = (e) => {
		let t = h();
		return {
			x: (e.x - t.ox) / t.k,
			y: (e.y - t.oy) / t.k
		};
	}, y = (t) => {
		let n = e.getBoundingClientRect();
		return {
			x: t.clientX - n.left,
			y: t.clientY - n.top
		};
	}, b = "", x = "";
	n.on("postrender", () => {
		let e = d().getCenter(), t = n.getSize(), r = `${e}|${d().getResolution()}|${t}`;
		if (r !== b) {
			b = r;
			for (let e of i) e();
		}
		if (r !== x && !d().getAnimating() && !d().getInteracting()) {
			x = r;
			for (let e of a) e();
		}
	});
	function S(e, t = !0) {
		let n = d(), r = {
			...e.center ? { center: _f(e.center) } : {},
			...e.zoom === void 0 ? {} : { resolution: 2 ** -g(e.zoom) },
			...e.anchor ? { anchor: _f(e.anchor) } : {}
		};
		n.cancelAnimations(), t ? n.animate({
			...r,
			duration: bf
		}) : (r.resolution && e.anchor ? n.adjustResolution(r.resolution / n.getResolution(), _f(e.anchor)) : r.resolution && n.setResolution(r.resolution), r.center && n.setCenter(r.center));
	}
	let C = (e, t) => {
		let { w: n, h: r } = f();
		return Math.log2(Math.min(Math.max(1, n - t * 2) / Math.max(1e-9, e.maxX - e.minX), Math.max(1, r - t * 2) / Math.max(1e-9, e.maxY - e.minY)));
	}, w = (e, t, n = !0) => S({
		center: {
			x: (e.minX + e.maxX) / 2,
			y: (e.minY + e.maxY) / 2
		},
		zoom: C(e, t)
	}, n);
	function T(e, t) {
		l = e, u = t, o = t.min, s = Math.max(t.max, c);
		let r = e.maxX - e.minX, i = e.maxY - e.minY;
		n.setView(xf({
			center: d().getCenter() ?? [0, 0],
			resolution: 2 ** -g(p()),
			min: o,
			max: s,
			within: {
				minX: e.minX - r,
				minY: e.minY - i,
				maxX: e.maxX + r,
				maxY: e.maxY + i
			}
		}));
	}
	function ee(e) {
		e !== c && (c = e, l && s !== Math.max(u.max, c) && T(l, u));
	}
	let E = /* @__PURE__ */ new Set(), D = /* @__PURE__ */ new Set(), O = null;
	n.on("click", (e) => {
		let t = e, [n, r] = t.pixel, i = Date.now(), a = t.originalEvent.pointerType === "touch" ? 20 : 6, o = !!O && i - O.t < 450 && Math.hypot(O.x - n, O.y - r) < a;
		O = o ? null : {
			x: n,
			y: r,
			t: i
		};
		for (let e of E) if (e(t, o) === !0) return;
		if (o) for (let e of D) e(t);
	});
	let te = 0, ne = null, re = 0, ie, ae = /* @__PURE__ */ new Set(), k = (e) => {
		e.preventDefault();
		for (let e of ae) e();
		te += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 10 : 1), ne = y(e), ie ? clearTimeout(ie) : d().beginInteraction(), ie = setTimeout(() => {
			ie = void 0, d().getInteracting() && d().endInteraction(0);
		}, 120), re ||= requestAnimationFrame(() => {
			re = 0;
			let e = p() - te * .0015 / Math.LN2;
			te = 0, ne && S({
				zoom: e,
				anchor: v(ne)
			}, !1);
		});
	};
	e.addEventListener("wheel", k, { passive: !1 });
	let oe = (e) => (t) => (e.add(t), () => {
		e.delete(t);
	});
	return {
		map: n,
		host: e,
		size: f,
		zoom: p,
		center: m,
		screen: h,
		toScreen: _,
		fromScreen: v,
		rel: y,
		clamp: g,
		moveTo: S,
		fit: w,
		zoomFor: C,
		limit: T,
		reach: ee,
		minZoom: () => o,
		maxZoom: () => s,
		onMove: oe(i),
		onRest: oe(a),
		onWheel: oe(ae),
		onClick: oe(E),
		onDouble: oe(D),
		pointOf: (e) => vf(e.coordinate),
		panning: (e) => {
			r.setActive(e);
		},
		destroy: () => {
			cancelAnimationFrame(re), clearTimeout(ie), E.clear(), D.clear(), e.removeEventListener("wheel", k), i.clear(), a.clear(), n.setTarget(void 0), n.dispose();
		}
	};
}
function Cf(e, t, n) {
	let r = e;
	return e instanceof HTMLCanvasElement && (r = document.createElement("div"), r.className = "mn-paint", r.style.cssText = "inset:0;pointer-events:none", e.style.position = "absolute", r.append(e)), r.style.position = "absolute", new Lc({
		zIndex: t,
		render: (e) => {
			let [t, i] = e.size, a = 1 / e.viewState.resolution, [o, s] = e.viewState.center;
			return n({
				k: a,
				ox: t / 2 - o * a,
				oy: i / 2 + s * a,
				w: t,
				h: i
			}), r;
		}
	});
}
function wf(e, t, n) {
	let r = document.createElement("canvas"), i = r.getContext("2d");
	return r.className = e, r.style.cssText = "left:0;top:0;pointer-events:none", Cf(r, t, (e) => {
		let t = window.devicePixelRatio || 1, a = Math.round(e.w * t), o = Math.round(e.h * t);
		(r.width !== a || r.height !== o) && (r.width = a, r.height = o), r.style.width = `${e.w}px`, r.style.height = `${e.h}px`, i.save();
		try {
			i.setTransform(t, 0, 0, t, 0, 0), i.clearRect(0, 0, e.w, e.h), n(i, e);
		} finally {
			i.restore();
		}
	});
}
var Tf = {
	base: 0,
	tiles: 100,
	objects: 150,
	light: 160,
	head: 170,
	marks: 180,
	grid: 200,
	features: 300,
	ring: 400,
	select: 410,
	pulse: 420,
	labels: 430,
	tools: 440,
	handles: 450
};
function Ef(e, t, n, r) {
	let i = new hf({
		element: t,
		position: _f(n),
		offset: r,
		stopEvent: !0
	});
	return e.map.addOverlay(i), {
		move: (e) => i.setPosition(_f(e)),
		remove: () => {
			e.map.removeOverlay(i);
		}
	};
}
function Df(e, t, n) {
	t.style.touchAction = "none", t.addEventListener("pointerdown", (t) => {
		if (t.button > 0) return;
		let r = e.rel(t), i = e.toScreen(n.where()), a = n.enabled(), o = !1, s = (t) => {
			let n = e.rel(t);
			return e.fromScreen({
				x: i.x + n.x - r.x,
				y: i.y + n.y - r.y
			});
		}, c = (i) => {
			if (i.pointerId !== t.pointerId) return;
			let c = e.rel(i);
			if (!o) {
				if (!a || Math.hypot(c.x - r.x, c.y - r.y) < 3) return;
				o = !0, n.start?.();
			}
			n.move(s(i), i);
		}, l = (e) => {
			if (e.pointerId === t.pointerId) {
				for (let [e, t] of [
					["pointermove", c],
					["pointerup", l],
					["pointercancel", l]
				]) window.removeEventListener(e, t);
				o ? n.end(s(e), e, e.type === "pointercancel") : e.type === "pointerup" && n.tap();
			}
		};
		for (let [e, t] of [
			["pointermove", c],
			["pointerup", l],
			["pointercancel", l]
		]) window.addEventListener(e, t);
	});
}
// src/ui/map-next/token/placing.ts
var Of = Jt(null), kf = Jt(null);
function Af(e, t, n) {
	if (e.button > 0) return;
	let r = kf.value, i = l(), a = ft(), o = bv(), s = {
		x: e.clientX,
		y: e.clientY
	}, c = !1, u = null, d = null, p = (e) => {
		if (!r) return !1;
		let t = r.host.getBoundingClientRect();
		return e.clientX >= t.left && e.clientX <= t.right && e.clientY >= t.top && e.clientY <= t.bottom;
	}, m = () => {
		u?.remove(), u = null, d = null;
	};
	function h(e) {
		let n = i.current;
		if (!r || !n || !p(e)) {
			m();
			return;
		}
		let s = r.fromScreen(r.rel(e)), c = {
			width: t.size,
			height: t.size
		}, l = f({
			x: 0,
			y: 0,
			...c
		}, oe(n)), h = a.placeAt(n._id, s, c, o.snapFor(e.altKey)), g = ve(n), _ = {
			x: h.x - g.x,
			y: h.y - g.y
		}, v = 2 ** r.zoom();
		u || (d = document.createElement("div"), d.className = "mn-tok-ghost", d.dataset.testid = "map-token-ghost", d.textContent = [...t.label][0] ?? "", u = Ef(r, d, _, [0, 0]), (d.parentElement ?? d).style.pointerEvents = "none"), d.style.width = `${l.width * v}px`, d.style.height = `${l.height * v}px`, u.move(_);
	}
	let g = (t) => {
		t.pointerId === e.pointerId && (!c && (e.pointerType === "touch" || Math.hypot(t.clientX - s.x, t.clientY - s.y) < 6) || (c = !0, t.preventDefault(), h(t)));
	}, _ = (i) => {
		if (!(i && i.pointerId !== e.pointerId)) {
			if (window.removeEventListener("pointermove", g), window.removeEventListener("pointerup", _), window.removeEventListener("pointercancel", _), window.removeEventListener("keydown", v, !0), m(), c) {
				let e = (e) => {
					e.stopPropagation(), e.preventDefault();
				};
				window.addEventListener("click", e, {
					capture: !0,
					once: !0
				}), setTimeout(() => window.removeEventListener("click", e, !0), 0);
			}
			i && i.type === "pointerup" && (c ? r && p(i) && t.run(r.fromScreen(r.rel(i)), o.snapFor(i.altKey)) : Math.hypot(i.clientX - s.x, i.clientY - s.y) < 6 && n());
		}
	}, v = (e) => {
		e.key === "Escape" && (e.stopPropagation(), e.preventDefault(), _());
	};
	window.addEventListener("pointermove", g), window.addEventListener("pointerup", _), window.addEventListener("pointercancel", _), window.addEventListener("keydown", v, !0);
}
// src/ui/map-next/token/ruler.ts
var jf = Jt([]), Mf = Jt(!1), Nf = Jt(!1), Pf = Jt(null);
function Ff(e, t) {
	let n = ot(e.units), r = n ? "尺" : e.units, i = [];
	e.distance !== null && i.push(e.mode && n ? `${e.mode.id === t ? "" : `${e.mode.label} `}${e.distance}/${e.mode.feet} ${r}` : `${e.distance} ${r}`), e.band === "dash" && i.push("需疾走"), e.band === "over" && i.push("超步速"), e.cost && e.cost.extra > 0 && i.push("含困难地形"), e.cost?.vault && i.push("含翻越");
	let a = e.path.at(-1)?.up ?? 0;
	return a && i.push(`${a > 0 ? "升" : "降"} ${Math.abs(a)}`), {
		path: e.path,
		want: e.want,
		band: e.band,
		blocked: !!e.by,
		label: i.join(" · ")
	};
}
function If(e, t, n) {
	let r = !1, i = (r) => {
		r.code === "Space" ? (r.preventDefault(), r.stopPropagation(), r.repeat || e()) : r.key === "Backspace" ? (r.preventDefault(), r.stopPropagation(), t()) : !n || r.code !== "KeyE" && r.code !== "KeyQ" || r.ctrlKey || r.metaKey || (r.preventDefault(), r.stopPropagation(), n(r.code === "KeyE" ? 1 : -1, r.shiftKey));
	}, a = (t) => {
		let n = !!(t.buttons & 2);
		n && !r && e(), r = n;
	}, o = (e) => {
		e.preventDefault(), e.stopPropagation();
	};
	return window.addEventListener("keydown", i, !0), window.addEventListener("pointermove", a, !0), window.addEventListener("contextmenu", o, !0), Mf.value = !0, () => {
		window.removeEventListener("keydown", i, !0), window.removeEventListener("pointermove", a, !0), setTimeout(() => {
			window.removeEventListener("contextmenu", o, !0), Mf.value = !1;
		}, 50);
	};
}
// src/ui/map-next/token/keyboard-walk.ts
function Lf() {
	let e = l(), t = ft();
	if (e.readOnly || !e.current || e.local?.ui.tool || Of.value || Pf.value) return null;
	let n = (n) => n.filter((n) => t.spot(e.current._id, n)?.token.locked !== !0);
	if (t.multi.length >= 2) {
		let e = n([...t.multi]);
		return e.length ? {
			kind: "tokens",
			ids: e
		} : null;
	}
	if (t.selected) {
		let e = n([t.selected.id]);
		return e.length ? {
			kind: "tokens",
			ids: e
		} : null;
	}
	return e.selected?.kind === "party" && ro().style === "tactical" ? {
		kind: "party",
		who: e.focused.who
	} : null;
}
var Rf = {
	KeyW: [0, -1],
	ArrowUp: [0, -1],
	KeyS: [0, 1],
	ArrowDown: [0, 1],
	KeyA: [-1, 0],
	ArrowLeft: [-1, 0],
	KeyD: [1, 0],
	ArrowRight: [1, 0]
};
function zf(e, t, [n, r]) {
	let i = e ? ye(e) : 50;
	if (!e || !wt(e)) return {
		x: t.x + n * i,
		y: t.y + r * i
	};
	let a = e.type === 2 || e.type === 3, o = S(e, t), s = i * Math.sqrt(3) / 2;
	return a && r ? {
		x: t.x + (o.i % 2 ? -1 : 1) * i / 2,
		y: t.y + r * s
	} : !a && n ? {
		x: t.x + n * s,
		y: t.y + (o.j % 2 ? -1 : 1) * i / 2
	} : {
		x: t.x + n * i,
		y: t.y + r * i
	};
}
function Bf(e) {
	let t = kf.value;
	if (!t) return;
	let n = t.toScreen(e), { w: r, h: i } = t.size();
	(n.x < r * .15 || n.x > r * .85 || n.y < i * .15 || n.y > i * .85) && l().focusOn(e);
}
var Vf;
async function Hf(e, t) {
	let n = l(), r = ro(), i = ft();
	if (!await r.rise(e, t)) return;
	let a = i.spot(n.current._id, e[0])?.token;
	if (!a) return;
	let o = i.centreOf(n.current._id, a), s = r.aboveOf(a), c = n.gridOn?.units === "ft" || !n.gridOn ? "尺" : n.gridOn.units, u = s ? `${s > 0 ? "升到" : "降到"} ${Math.abs(s)} ${c}` : "回到地面";
	jf.value = [{
		path: [o],
		want: o,
		band: null,
		blocked: !1,
		label: u
	}], clearTimeout(Vf), Vf = setTimeout(() => {
		jf.value = [];
	}, 1400);
}
var Uf = Promise.resolve(), Wf = 0;
function Gf(e) {
	if ((e.code === "KeyE" || e.code === "KeyQ") && !e.ctrlKey && !e.metaKey && !e.altKey) {
		let t = Lf();
		if (t?.kind !== "tokens") return !1;
		let n = (e.shiftKey ? 1 : ro().heightStep) * (e.code === "KeyE" ? 1 : -1);
		return Uf = Uf.then(() => Hf(t.ids, n)), !0;
	}
	let t = Rf[e.code];
	if (!t || e.ctrlKey || e.metaKey || !Lf()) return !1;
	if (Wf > 1) return !0;
	Wf++;
	let n = e.altKey;
	return Uf = Uf.then(async () => {
		let e = l(), r = ro(), i = ft(), a = Lf(), o = e.gridOn;
		if (!a) return;
		let s = {
			tactical: r.style === "tactical" && !n,
			snap: !!o,
			route: !1
		};
		if (a.kind === "party") {
			let e = i.stateOfTeam(a.who).marker?.point;
			if (e) {
				await r.moveTeam(a.who, [zf(o, e, t)], s);
				let n = i.stateOfTeam(a.who).marker?.point;
				n && Bf(n);
			}
			return;
		}
		let c = a.ids.flatMap((n) => {
			let r = i.spot(e.current._id, n)?.token;
			return r ? [{
				id: n,
				points: [zf(o, i.centreOf(e.current._id, r), t)]
			}] : [];
		}), u = await r.moveTokens(c, s);
		u?.actors[0] && Bf(u.actors[0].to.at);
	}).finally(() => {
		Wf--;
	}), !0;
}
// src/ui/map-next/LossList.vue?vue&type=script&setup=true&lang.ts
var Kf = {
	class: "mn-loss",
	"data-testid": "loss-list"
}, qf = {
	key: 0,
	class: "trpg-field__err",
	role: "alert"
}, Jf = {
	key: 1,
	class: "trpg-field__hint",
	role: "status"
}, Yf = {
	key: 3,
	class: "trpg-field__hint mn-loss__names",
	"data-testid": "loss-note-names"
}, Xf = /* @__PURE__ */ u({
	__name: "LossList",
	props: /*@__PURE__*/ Ce({
		what: {},
		loss: {}
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: /*@__PURE__*/ Ce(["ready"], ["update:modelValue"]),
	setup(e, { emit: t }) {
		let n = e, r = re(e, "modelValue"), i = t, a = l(), o = L(null), c = z(() => n.loss ?? o.value), u = L(""), d = 0;
		s(() => JSON.stringify(n.what), async () => {
			let e = ++d;
			if (o.value = null, u.value = "", n.loss) i("ready", !0);
			else {
				i("ready", !1);
				try {
					let t = await a.deletionLoss(n.what);
					e === d && (o.value = t, i("ready", !0));
				} catch (t) {
					e === d && (u.value = t instanceof Error ? t.message : String(t), i("ready", !0));
				}
			}
		}, { immediate: !0 });
		let f = z(() => "table" in n.what), p = z(() => !("refs" in n.what) && !f.value), m = z(() => c.value?.notes.filter((e) => !e.elsewhere) ?? []), h = (e) => e.map((e) => `《${e.name || "没有名字的笔记"}》`).join(""), _ = (e) => e.toLocaleString("en-US"), v = z(() => {
			let e = c.value;
			if (!e) return [];
			let t = [];
			return p.value && e.places && !("file" in n.what && n.what.all) && t.push(`图上的 ${_(e.places)} 个地点一起删掉。`), p.value && e.tables.length && t.push(`跟这张图一起导入的表一起删掉：${e.tables.map((e) => e.name).join("、")}。`), f.value && e.tables.length > 1 && t.push(`这几张表在同一份文件里，一起删掉：${e.tables.map((e) => e.name).join("、")}。`), e.extras && t.push("包内其余资料（角色、物品等原样存着的记录）一起删掉。"), e.rels && t.push(`${_(e.rels)} 条关联自动断开。`), e.tableNotes.length && t.push(f.value ? `有 ${e.tableNotes.length} 篇笔记放着它，那一块会一起去掉，笔记里你写的字不动。` : `笔记${h(e.tableNotes)}里放着这些表，只去掉那一块，字不动。`), t;
		});
		return (e, t) => (F(), V("div", Kf, [
			u.value ? (F(), V("p", qf, [me(lt, {
				name: "warning",
				size: 14
			}), Ut("数不出会影响什么：" + O(u.value), 1)])) : c.value ? De("", !0) : (F(), V("p", Jf, "正在数会影响什么…")),
			(F(!0), V(Qe, null, Bt(v.value, (e) => (F(), V("p", {
				key: e,
				class: "mn-remove__keep"
			}, O(e), 1))), 128)),
			m.value.length ? (F(), Ge(kt, {
				key: 2,
				modelValue: r.value,
				"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
				class: "mn-form__check",
				"data-testid": "loss-notes"
			}, {
				default: g(() => [Ut("上面的 " + O(m.value.length) + " 篇笔记也删掉", 1)]),
				_: 1
			}, 8, ["modelValue"])) : De("", !0),
			m.value.length && p.value ? (F(), V("p", Yf, "挂在要删的东西上的：" + O(h(m.value)), 1)) : De("", !0)
		]));
	}
}), Zf = {
	key: 0,
	class: "trpg-field__err mn-form__fail",
	role: "alert",
	"data-testid": "confirm-failure"
}, Qf = {
	key: 1,
	"data-testid": "loss-also"
}, $f = { class: "mn-form__actions" }, ep = ["disabled"], tp = /* @__PURE__ */ u({
	__name: "LossConfirm",
	props: {
		what: {},
		yes: {},
		run: { type: Function },
		also: {}
	},
	setup(e) {
		let t = e, n = x(), r = L(""), i = L(!1), a = L(!1), o = L(!1);
		async function s() {
			if (!i.value && a.value) {
				i.value = !0, r.value = "";
				try {
					await t.run(o.value), n.done();
				} catch (e) {
					r.value = e instanceof Error ? e.message : String(e);
				} finally {
					i.value = !1;
				}
			}
		}
		return (t, c) => (F(), V("form", {
			class: "mn-form",
			"data-testid": "loss-confirm",
			novalidate: "",
			onSubmit: le(s, ["prevent"])
		}, [
			r.value ? (F(), V("p", Zf, [me(lt, {
				name: "warning",
				size: 14
			}), Ut("没有成功：" + O(r.value), 1)])) : De("", !0),
			e.also ? (F(), V("p", Qf, O(e.also), 1)) : De("", !0),
			me(Xf, {
				modelValue: o.value,
				"onUpdate:modelValue": c[0] ||= (e) => o.value = e,
				what: e.what,
				onReady: c[1] ||= (e) => a.value = e
			}, null, 8, ["modelValue", "what"]),
			c[3] ||= R("p", { class: "trpg-field__hint" }, "删完可以撤销。", -1),
			R("div", $f, [R("button", {
				class: "trpg-btn trpg-btn--danger",
				type: "submit",
				disabled: i.value || !a.value,
				"data-testid": "confirm-yes"
			}, O(e.yes), 9, ep), R("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				"data-testid": "confirm-no",
				onClick: c[2] ||= (e) => d(n).done()
			}, "取消")])
		], 32));
	}
});
// src/ui/map-next/delete-asking.ts
async function np(e, t, n) {
	return (await l().deletionLoss({ refs: e })).notes.some((e) => !e.elsewhere) ? (x().open({
		key: "delete-asking",
		title: t,
		component: Lt(tp),
		props: {
			what: { refs: e },
			yes: "删除",
			run: n
		},
		variant: "dialog",
		width: 440,
		height: 300
	}), !0) : (await n(!1), !1);
}
// src/ui/map-next/tool-sets.ts
var rp = [
	{
		id: "draw",
		label: "画图",
		icon: "pencil-simple",
		key: "D",
		desc: "绘制点标记、线要素与面区域"
	},
	{
		id: "grid",
		label: "网格",
		icon: "grid-four",
		key: "G",
		desc: "对齐网格与校准比例尺"
	},
	{
		id: "measure",
		label: "测距",
		icon: "ruler",
		key: "M",
		desc: "测量距离与格数（直线、折线共用一把尺）"
	},
	{
		id: "fog",
		label: "迷雾",
		icon: "cloud-fog",
		key: "F",
		desc: "手动揭开和遮住迷雾"
	}
], ip = (e) => rp.find((t) => t.id === e), ap = "general", op = rp.map((e) => e.id), sp = [{
	id: ap,
	name: "通用",
	tools: [...op],
	builtin: !0
}, {
	id: "all",
	name: "全部工具",
	tools: [...op],
	builtin: !0
}], cp = [
	"通用",
	"全部工具",
	"跑团",
	"改图"
], lp = "每个工具集至少保留 1 个工具", up = () => ({
	activeToolSetId: ap,
	customToolSets: []
}), dp = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function fp(e) {
	let t = up();
	if (!dp(e)) return t;
	let n = /* @__PURE__ */ new Set();
	if (Array.isArray(e.customToolSets)) for (let r of e.customToolSets) {
		if (!dp(r) || typeof r.id != "string" || !r.id.startsWith("custom:") || typeof r.name != "string" || n.has(r.id)) continue;
		let e = r.name.trim();
		if (!e || e.length > 20 || cp.includes(e) || t.customToolSets.some((t) => t.name === e)) continue;
		let i = Array.isArray(r.tools) ? r.tools.map((e) => e === "walls" ? "draw" : e).filter((e) => op.includes(e)) : [], a = i.filter((e, t) => i.indexOf(e) === t);
		a.length && (n.add(r.id), t.customToolSets.push({
			id: r.id,
			name: e,
			tools: a
		}));
	}
	return typeof e.activeToolSetId == "string" && [...sp, ...t.customToolSets].some((t) => t.id === e.activeToolSetId) && (t.activeToolSetId = e.activeToolSetId), t;
}
var pp = (e) => [...sp.map((e) => ({
	...e,
	tools: [...e.tools]
})), ...e.customToolSets], mp = (e, t) => pp(e).find((e) => e.id === t) ?? pp(e)[0];
function hp(e, t, n) {
	let r = t.trim();
	return r ? r.length > 20 ? "名称最多 20 个字" : cp.includes(r) || e.customToolSets.some((e) => e.id !== n && e.name === r) ? "已有同名工具集，请换个名称" : "" : "工具集名称不能为空";
}
var gp = 0, _p = () => `custom:${Date.now().toString(36)}${(gp++).toString(36)}`;
function vp(e, t, n = [...op]) {
	let r = hp(e, t);
	if (r) throw Error(r);
	let i = {
		id: _p(),
		name: t.trim(),
		tools: n.length ? [...n] : [...op]
	};
	return {
		activeToolSetId: i.id,
		customToolSets: [...e.customToolSets, i]
	};
}
function yp(e, t, n) {
	let r = hp(e, n, t);
	if (r) throw Error(r);
	return {
		...e,
		customToolSets: e.customToolSets.map((e) => e.id === t ? {
			...e,
			name: n.trim()
		} : e)
	};
}
function bp(e, t) {
	let n = mp(e, t), r = `${n.name} 副本`.slice(0, 20), i = r, a = 2;
	for (; hp(e, i);) i = `${r.slice(0, 20 - String(a).length - 1)} ${a++}`;
	return vp(e, i, n.tools);
}
function xp(e, t) {
	return {
		customToolSets: e.customToolSets.filter((e) => e.id !== t),
		activeToolSetId: e.activeToolSetId === t ? ap : e.activeToolSetId
	};
}
function Sp(e, t, n) {
	let r = e.customToolSets.find((e) => e.id === t);
	if (!r) return {
		prefs: e,
		error: ""
	};
	let i = r.tools.includes(n);
	if (i && r.tools.length <= 1) return {
		prefs: e,
		error: lp
	};
	let a = i ? r.tools.filter((e) => e !== n) : [...r.tools, n];
	return {
		prefs: {
			...e,
			customToolSets: e.customToolSets.map((e) => e.id === t ? {
				...e,
				tools: a
			} : e)
		},
		error: ""
	};
}
function Cp(e, t, n, r) {
	let i = e.customToolSets.find((e) => e.id === t), a = i ? i.tools.indexOf(n) : -1;
	if (!i || a < 0 || a + r < 0 || a + r >= i.tools.length) return e;
	let o = [...i.tools];
	return [o[a], o[a + r]] = [o[a + r], o[a]], {
		...e,
		customToolSets: e.customToolSets.map((e) => e.id === t ? {
			...e,
			tools: o
		} : e)
	};
}
// src/ui/map-next/local-prefs.ts
var wp = "trpg-assistant:map-tools-v1", Tp = "trpg-assistant:map-scene-local-v1", Ep = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Dp(e) {
	try {
		return typeof localStorage > "u" ? null : JSON.parse(localStorage.getItem(e) ?? "null");
	} catch (e) {
		return console.warn("[trpg-assistant] 读取地图本机偏好失败", e), null;
	}
}
function Op(e, t) {
	try {
		typeof localStorage < "u" && localStorage.setItem(e, JSON.stringify(t));
	} catch (e) {
		console.warn("[trpg-assistant] 保存地图本机偏好失败", e);
	}
}
var kp = st(fp(Dp(wp)));
function Ap(e) {
	kp.activeToolSetId = e.activeToolSetId, kp.customToolSets = e.customToolSets;
}
s(kp, () => Op(wp, {
	activeToolSetId: kp.activeToolSetId,
	customToolSets: kp.customToolSets
}), { deep: !0 });
function jp() {
	let e = Dp(Tp), t = {};
	if (Ep(e) && Ep(e.grid)) for (let [n, r] of Object.entries(e.grid)) typeof r == "boolean" && (t[n] = r);
	return t;
}
var Mp = st(jp());
s(Mp, () => Op(Tp, { grid: Mp }), { deep: !0 });
var Np = (e, t) => {
	Mp[e] = t;
}, Pp = (e) => {
	delete Mp[e];
}, Fp = "trpg-assistant:map-light-v1", Ip = Dp(Fp), Lp = st({
	on: !(Ep(Ip) && Ip.on === !1),
	baked: Ep(Ip) && Ip.baked === !0,
	quality: Ep(Ip) && (Ip.quality === "saver" || Ip.quality === "high") ? Ip.quality : "balanced"
});
s(Lp, () => Op(Fp, {
	on: Lp.on,
	baked: Lp.baked,
	quality: Lp.quality
}), { deep: !0 });
var Rp = "trpg-assistant:map-light-range-v1", zp = Dp(Rp), Bp = (e) => typeof e == "number" && Number.isFinite(e) && e >= 0 && e < 1e5, Vp = st({ last: Ep(zp) && Bp(zp.bright) && Bp(zp.dim) ? {
	bright: zp.bright,
	dim: zp.dim
} : null });
function Hp(e) {
	Vp.last = e, Op(Rp, e);
}
var Up = st({
	unsupported: !1,
	failed: "",
	lowered: null,
	scene: ""
});
function Wp(e) {
	Up.scene !== e && Object.assign(Up, {
		scene: e,
		failed: "",
		lowered: null
	});
}
var Gp = (e) => e?.baked ? "baked" : "on", Kp = (e) => Up.unsupported ? "这台设备画不出光影" : Up.failed === e ? "这张图画不出光影" : "", qp = "添加底图或数据后可用", Jp = "插件在另一个窗口里已打开，这个窗口只能查看", Yp = ["插件在另一个窗口里已打开，", "这个窗口只能查看，不能新建或修改。"], Xp = "添加底图或数据", Zp = "导入图片或地图文件，也可以粘贴在线地址", Qp = "尚未放置（暂无底图）", $p = "尚未放置", em = "当前地图还没有地点与数据", tm = "放置队伍后可用", nm = "添加地图", rm = "新建空白图，或导入地图与资料", im = "当前战役还没有地图", am = "暂无地图", om = "暂无地图", sm = "添加地图后查看", cm = "添加底图后可用", lm = "当前格式暂不支持画布显示", um = "只读模式下无法画图（另一个窗口正在使用助手）", dm = "只读模式下无法校准网格（另一个窗口正在使用助手）", fm = "添加底图后可画图", pm = "添加底图后可校准网格", mm = "当前地图未校准网格，无法开启吸附", hm = "已放弃未完成的绘制", gm = "已放弃未应用的网格调整", _m = (e, t) => t ? `已删除「${e}」· 它挂的笔记还在笔记目录里` : `已删除「${e}」`, vm = {
	cols: "整图列数",
	rows: "整图行数",
	size: "每格 px",
	shiftX: "偏移 X",
	shiftY: "偏移 Y",
	distance: "每格距离",
	units: "单位"
}, ym = "只读模式下无法放置队伍（另一个窗口正在使用助手）", bm = "只读模式下无法清除队伍位置（另一个窗口正在使用助手）", xm = "只读模式下无法移动队伍（另一个窗口正在使用助手）", Sm = "只读模式下无法修改（另一个窗口正在使用助手）", Cm = "只读模式下无法删除（另一个窗口正在使用助手）", wm = "点击地图放置队伍（按住 Alt 自由落点）", Tm = "点击地图放置队伍", Em = "这张地图还没有要素图层", Dm = "放置队伍后显示附近", Om = "附近范围内暂无地点，可调大范围", km = (e) => `已筛选 ${e} 个类别，范围内暂无结果`, Am = (e) => `附近没有「${e}」`, jm = (e) => `${e}使用中 · 队伍位置暂不显示`, Mm = "按名称排列中，先切到手动顺序", Nm = "这张图只有这一层：整张并进别的图用「并入其他地图作为一层…」，挪位置用「移到…」", Pm = "只有一层的图才能并成别的图的一层，可以先把其他层拆出去", Fm = [
	"#8A3529",
	"#3A5A78",
	"#3E6B48",
	"#A6752B",
	"#6B4C7A",
	"#5B4B3E"
], Im = .12, Lm = (e, t) => typeof e.color == "string" && e.color ? e.color : Fm[t % Fm.length];
function Rm(e) {
	return new Map(e.map((e, t) => [e.id, Lm(e.style, t)]));
}
function zm(e) {
	let t = null, n = (e, n) => {
		Number.isFinite(e) && Number.isFinite(n) && (t = t ? {
			minX: Math.min(t.minX, e),
			minY: Math.min(t.minY, n),
			maxX: Math.max(t.maxX, e),
			maxY: Math.max(t.maxY, n)
		} : {
			minX: e,
			minY: n,
			maxX: e,
			maxY: n
		});
	};
	for (let t of e.regions) for (let e of t.polygons) for (let [t, r] of e) n(t, r);
	for (let t of e.streets) for (let [e, r] of t.points) n(e, r);
	for (let t of e.markers) n(t.x, t.y);
	return t;
}
function Bm(e, t = Im, n = 200) {
	let r = Math.max(e.maxX - e.minX, n * .2), i = Math.max(e.maxY - e.minY, n * .2), a = Math.max(r, n), o = Math.max(i, n), s = (e.minX + e.maxX) / 2, c = (e.minY + e.maxY) / 2;
	return {
		minX: s - a / 2 - a * t,
		maxX: s + a / 2 + a * t,
		minY: c - o / 2 - o * t,
		maxY: c + o / 2 + o * t
	};
}
function Vm(e) {
	return e.type === "Polygon" ? [e.coordinates] : e.type === "MultiPolygon" ? e.coordinates : [];
}
var Hm = {
	sm: 3.5,
	md: 5,
	lg: 7
}, Um = "#F8F5EE";
function Wm(e) {
	return .6 + .4 * Math.min(1, Math.max(0, e) / .6);
}
var Gm = {
	sm: 2,
	md: 3.5,
	lg: 5.5
}, Km = {
	pointSize: "sm",
	strokeWidth: "sm",
	fillOpacity: .15,
	strokeStyle: "solid",
	borderStyle: "solid"
};
function qm(e, t, n) {
	return {
		radius: Hm[t?.pointSize ?? Km.pointSize],
		color: Um,
		weight: 1.5,
		fillColor: t?.color ?? e,
		fillOpacity: 1,
		opacity: Math.max(.3, n)
	};
}
var Jm = {
	weight: 1,
	opacity: .6,
	fill: .01
};
function Ym(e, t, n, r = !1) {
	return r && !t?.strokeWidth ? {
		color: t?.color ?? e,
		weight: Jm.weight,
		opacity: Math.min(Jm.opacity, Math.max(.3, n)),
		...t?.strokeStyle === "dashed" ? { dashArray: "8 6" } : {}
	} : {
		color: t?.color ?? e,
		weight: Gm[t?.strokeWidth ?? Km.strokeWidth],
		opacity: Math.min(.85, Math.max(.3, n)),
		...(t?.strokeStyle ?? Km.strokeStyle) === "dashed" ? { dashArray: "8 6" } : {}
	};
}
function Xm(e, t, n = !1) {
	let r = t?.color ?? e, i = t?.borderStyle ?? Km.borderStyle, a = n && t?.fillOpacity === void 0;
	return {
		color: r,
		weight: a ? Jm.weight : 1.5,
		opacity: a ? Jm.opacity : .72,
		fillColor: r,
		fillOpacity: a ? Jm.fill : t?.fillOpacity ?? Km.fillOpacity,
		...i === "dashed" ? { dashArray: "8 6" } : {},
		...i === "none" ? { stroke: !1 } : {}
	};
}
// src/ui/map-next/tool-draw.ts
var Zm = [
	{
		kind: "point",
		label: "点",
		icon: "map-pin"
	},
	{
		kind: "line",
		label: "线",
		icon: "path"
	},
	{
		kind: "area",
		label: "面",
		icon: "polygon"
	}
], Qm = [
	{
		mode: "select",
		label: "选择",
		icon: "cursor"
	},
	...Zm.map((e) => ({
		mode: e.kind,
		label: e.label,
		icon: e.icon
	})),
	{
		mode: "tile",
		label: "图块",
		icon: "image"
	},
	{
		mode: "light",
		label: "灯光",
		icon: "lightbulb"
	}
], $m = {
	point: 1,
	line: 2,
	area: 3
}, eh = {
	point: [
		{
			name: "地点",
			layer: "place"
		},
		{
			name: "入口",
			layer: "place"
		},
		{
			name: "危险",
			layer: "place"
		},
		{
			name: "线索",
			layer: "place"
		}
	],
	line: [
		{
			name: "道路",
			layer: "road"
		},
		{
			name: "河流",
			layer: "river"
		},
		{
			name: "边界",
			layer: "custom"
		},
		{
			name: "通道",
			layer: "custom"
		}
	],
	area: [
		{
			name: "区块",
			layer: "region"
		},
		{
			name: "房间",
			layer: "custom"
		},
		{
			name: "地势",
			layer: "terrain"
		},
		{
			name: "势力",
			layer: "custom"
		}
	]
}, th = {
	point: "place",
	line: "custom",
	area: "custom"
}, nh = {
	common: {
		label: "常用",
		hint: "道路、河流、区块…"
	},
	tactic: {
		label: "战术",
		hint: "墙、门、地形…"
	},
	custom: {
		label: "自定",
		hint: "本战役自建的类型"
	}
}, rh = "困难地形", ih = {
	point: [],
	line: ((e) => e.map((e) => ({
		name: bi.find((t) => t.id === e).label,
		layer: "custom",
		wall: e
	})))(bi.map((e) => e.id)),
	area: [
		{
			name: rh,
			layer: "custom",
			difficult: !0
		},
		{
			name: "明暗区",
			layer: "custom",
			darkness: !0
		},
		{
			name: "楼梯",
			layer: "custom",
			stair: !0
		}
	]
}, ah = (e) => [
	"common",
	"tactic",
	"custom"
].filter((t) => t !== "tactic" || ih[e].length > 0), oh = (e, t, n) => t === "common" ? eh[e] : t === "tactic" ? ih[e] : n.map((t) => ({
	name: t,
	layer: th[e]
})), sh = (e, t) => eh[e].find((e) => e.name === t)?.layer ?? th[e];
function ch(e) {
	let t = e.trim();
	return t && [...t].length <= 16 ? t : null;
}
var lh = (e) => e ? e.type === "Point" || e.type === "MultiPoint" ? "point" : e.type === "LineString" || e.type === "MultiLineString" ? "line" : e.type === "Polygon" || e.type === "MultiPolygon" ? "area" : null : null;
function uh(e, t) {
	let n = new Set(eh[e].map((e) => e.name)), r = [];
	for (let i of t) i.kind === e && i.category && !n.has(i.category) && !(i.difficult && i.category === rh) && !r.includes(i.category) && r.push(i.category);
	return r;
}
var dh = {
	point: [
		0,
		1,
		2,
		3,
		4,
		5
	],
	line: [
		5,
		1,
		0,
		2,
		3,
		4
	],
	area: [
		0,
		1,
		2,
		3,
		4,
		5
	]
}, fh = (e) => dh[e].map((e) => Fm[e]), ph = (e) => e === "point" ? {
	color: fh("point")[0],
	pointSize: "md"
} : e === "line" ? {
	color: fh("line")[0],
	strokeWidth: "md",
	strokeStyle: "solid"
} : {
	color: fh("area")[0],
	fillOpacity: .3,
	borderStyle: "solid"
}, mh = (e) => `新${e}`;
function hh(e, t) {
	let n = 0;
	for (let r of t) {
		let t = r.startsWith(`${e} `) && /^\d+$/.test(r.slice(e.length + 1)) ? Number(r.slice(e.length + 1)) : 0;
		t > n && (n = t);
	}
	return `${e} ${n + 1}`;
}
var gh = (e, t) => t >= $m[e];
function _h(e, t) {
	let n = t.map((e) => [Math.round(e.x * 100) / 100, Math.round(e.y * 100) / 100]);
	return e === "point" ? {
		type: "Point",
		coordinates: n[0]
	} : e === "line" ? {
		type: "LineString",
		coordinates: n
	} : {
		type: "Polygon",
		coordinates: [[...n, n[0]]]
	};
}
function vh(e, t, n, r) {
	if (!n || r || !e || e.type === 0) return {
		pt: t,
		snapped: !1
	};
	let i = It(e, t, "vertex"), a = b(e, S(e, t));
	return {
		pt: Math.hypot(i.x - t.x, i.y - t.y) <= Math.hypot(a.x - t.x, a.y - t.y) ? i : a,
		snapped: !0
	};
}
var yh = (e, t) => e <= (t ? 18 : 12), bh = (e) => e === "door" || e === "secret" || e === "window";
function xh(e, t) {
	let n = st({
		continuous: {
			common: !1,
			tactic: !0,
			custom: !1
		},
		snapEnds: !0,
		height: null,
		side: "left",
		locked: !1
	}), r = Jt(null), i = L(""), a = (t) => {
		let n = e.current;
		n && (r.value = {
			owner: Ze().owner?.ownerKey ?? "",
			scene: n._id,
			level: e.level?._id ?? null,
			preset: t
		});
	}, o = () => {
		r.value = null, i.value = "";
	};
	function s(r, i, a) {
		if (a.alt) return r;
		let o = n.snapEnds ? Ai(t().walls(), r, a.zoom, a.chain.slice(0, 1)) : null;
		if (o) return o;
		let s = a.grid ? e.gridOn : null;
		return s && s.type !== 0 && !(bh(i) && ji(t().walls(), r, 12 / a.zoom)) ? It(s, r, "vertex") : r;
	}
	return {
		options: n,
		origin: r,
		note: i,
		begin: a,
		clear: o,
		snap: s
	};
}
// src/core/map/grid-detect/client.ts
function Sh(e, t, n, r = (e) => new Worker(e, { type: "module" })) {
	return new Promise((i, a) => {
		let o = () => new DOMException("自动对齐已停止", "AbortError");
		if (n.aborted) {
			a(o());
			return;
		}
		let s = r(e), c = () => {
			clearTimeout(u), n.removeEventListener("abort", l), s.terminate();
		}, l = () => {
			c(), a(o());
		}, u = setTimeout(() => {
			c(), a(/* @__PURE__ */ Error("找格线的后台线程 30 秒没有起来"));
		}, 3e4);
		n.addEventListener("abort", l, { once: !0 }), s.onerror = (e) => {
			c(), a(/* @__PURE__ */ Error(`找格线的后台线程出错：${e.message}`));
		}, s.onmessage = (e) => {
			e.data.ready ? (clearTimeout(u), s.postMessage({
				id: 1,
				op: "gridDetect",
				picture: t
			}, [t.image.data.buffer])) : (c(), e.data.err === void 0 ? i(e.data.ok) : a(Error(e.data.err)));
		};
	});
}
// src/core/map/grid-detect/mapStretch.ts
var Ch = {
	x: 1,
	y: 1
};
function wh(e, t, n) {
	let r = (n.rotation ?? 0) * Math.PI / 180, i = Math.cos(r), a = Math.sin(r), o = {
		width: e * Math.abs(i) + t * Math.abs(a),
		height: e * Math.abs(a) + t * Math.abs(i)
	};
	return {
		cos: i,
		sin: a,
		box: o,
		corner: {
			x: (e - o.width) / 2,
			y: (t - o.height) / 2
		}
	};
}
function Th(e, t, n) {
	let { cos: r, sin: i, corner: a } = wh(t.width, t.height, n), o = (e.x - (n.offset?.x ?? 0)) / n.x + a.x - t.width / 2, s = (e.y - (n.offset?.y ?? 0)) / n.y + a.y - t.height / 2;
	return {
		x: t.width / 2 + r * o - i * s,
		y: t.height / 2 + i * o + r * s
	};
}
var Eh = (e) => !!e && (e.gridType === "hex-horizontal" || e.gridType === "hex-vertical") && (e.confidence ?? 0) >= .3 && e.cellSize > 0;
function Dh(e, t, n, r) {
	let i = e.gridType === "hex-vertical" ? r === 3 ? 3 : 2 : r === 5 ? 5 : 4, a = e.mapStretch ?? Ch, o = i === 2 || i === 4 ? {
		i: 1,
		j: 1
	} : {
		i: 0,
		j: 0
	}, s = Ae({
		type: i,
		size: e.cellSize,
		exact: {
			type: i,
			size: e.cellSize,
			x: 0,
			y: 0,
			stretchX: 1,
			stretchY: 1,
			rotation: 0
		}
	}, o), c = Th({
		x: e.offsetX - s.x,
		y: e.offsetY - s.y
	}, t, a), l = n.width / t.width, u = n.height / t.height;
	return ut(et({
		type: i,
		size: e.cellSize,
		x: c.x * l,
		y: c.y * u,
		stretchX: l / a.x,
		stretchY: u / a.y,
		rotation: a.rotation ?? 0
	}));
}
// src/core/map/grid-detect/grayImage.ts
function Oh(e, t, n, r, i = document.createElement("canvas")) {
	let a = Math.min(1, r / Math.max(t, n)), o = Math.max(1, Math.round(t * a)), s = Math.max(1, Math.round(n * a));
	i.width = o, i.height = s;
	let c = kh(i);
	if (!c) return null;
	c.drawImage(e, 0, 0, o, s);
	let { data: l } = c.getImageData(0, 0, o, s), u = new Float32Array(o * s);
	for (let e = 0; e < u.length; e++) {
		let t = e * 4;
		u[e] = .299 * l[t] + .587 * l[t + 1] + .114 * l[t + 2];
	}
	return {
		width: o,
		height: s,
		data: u
	};
}
function kh(e) {
	return typeof OffscreenCanvas < "u" && e instanceof OffscreenCanvas, e.getContext("2d", { willReadFrequently: !0 });
}
// src/ui/map-next/grid-picture.ts
var Ah = 2048;
async function jh(e) {
	let t = new Image();
	t.crossOrigin = "anonymous", t.src = e;
	try {
		await t.decode();
		let e = t.naturalWidth, n = t.naturalHeight;
		if (e < 64 || n < 64) return null;
		let r = Oh(t, e, n, Ah);
		return r ? {
			image: r,
			size: {
				width: e,
				height: n
			}
		} : null;
	} catch (e) {
		return console.warn("[trpg-assistant] 这张底图读不了画面，不能自动找格线", e), null;
	}
}
var Mh = 2e3, Nh = [
	"尺",
	"米",
	"里",
	"公里",
	"格"
], Ph = {
	size: "请输入 10 到 2000 之间的整数",
	cells: "请输入 1 到 500 之间的数字",
	shift: "偏移量需为整数（单位：像素）",
	distance: "每格距离必须大于 0",
	units: "请填写距离单位（最多 6 字）"
}, Fh = [
	{
		id: "orange",
		label: "橙",
		color: "#E85D2A",
		swatch: "#E85D2A",
		alpha: .72
	},
	{
		id: "white",
		label: "白",
		color: "#FFFFFF",
		swatch: "#FFFFFF",
		alpha: .78
	},
	{
		id: "black",
		label: "黑",
		color: "#1C1917",
		swatch: "#2B2520",
		alpha: .65
	}
], Ih = (e) => Fh.find((t) => t.id === e) ?? Fh[0], Lh = (e) => Fh[(Fh.findIndex((t) => t.id === e) + 1) % Fh.length].id, Rh = (e, t) => (e % t + t) % t, zh = (e) => e === 0 ? 0 : e, Bh = (e) => Math.round(e * 10) / 10, Vh = (e) => Math.min(Mh, Math.max(10, Math.round(e)));
function Hh(e, t) {
	let n = Math.min(t.w, t.h);
	return n >= 4 * e ? 4 : n >= 2 * e ? 2 : 1;
}
var Uh = (e) => ({
	x: zh(Math.round(Rh(e.ax, e.size) + (e.ox ?? 0))),
	y: zh(Math.round(Rh(e.ay, e.size) + (e.oy ?? 0)))
}), Wh = (e) => {
	let t = Uh(e);
	return {
		size: e.size,
		shiftX: t.x,
		shiftY: t.y,
		...e.ox || e.oy ? {
			baseX: e.ox ?? 0,
			baseY: e.oy ?? 0
		} : {}
	};
};
function Gh(t) {
	let n = e(Wh(t));
	return {
		x: t.ax - Rh(t.ax, t.size) + n.x,
		y: t.ay - Rh(t.ay, t.size) + n.y
	};
}
var Kh = (e) => {
	let t = Uh(e);
	return {
		type: 1,
		size: e.size,
		shiftX: t.x,
		shiftY: t.y,
		distance: e.distance,
		units: e.units.trim()
	};
};
function qh(t, n) {
	let r = Math.min(t.w, t.h), i = !!n && n.calibrated && n.type === 1, a = !!n && n.size >= 24 && n.size <= Math.max(24, r / 4), o = Vh(i || a ? n.size : Math.min(120, Math.max(32, Math.round(r / 16)))), s = n ? e(n) : {
		x: 0,
		y: 0
	}, c = i ? {
		x: Rh(s.x, o),
		y: Rh(s.y, o)
	} : {
		x: 0,
		y: 0
	};
	return {
		size: o,
		distance: i ? n.distance : 5,
		units: i && n.units.trim() ? n.units.trim() : "尺",
		ax: c.x,
		ay: c.y,
		...n?.baseX || n?.baseY ? {
			ox: n.baseX ?? 0,
			oy: n.baseY ?? 0
		} : {}
	};
}
function Jh(e, t) {
	let n = Gh(e), r = Hh(e.size, t);
	return {
		x0: n.x,
		y0: n.y,
		x1: n.x + r * e.size,
		y1: n.y + r * e.size
	};
}
var Yh = {
	top: 76,
	left: 44,
	bottom: 28,
	right: 44
}, Xh = (e, t) => Bh(t.w / e.size), Zh = (e, t) => Bh(t.h / e.size), Qh = (e, t) => {
	let n = Uh(e);
	return {
		cols: Xh(e, t).toFixed(1),
		rows: Zh(e, t).toFixed(1),
		size: String(e.size),
		shiftX: String(n.x),
		shiftY: String(n.y),
		distance: String(e.distance),
		units: e.units
	};
};
function $h(e) {
	let t = {}, n = Number(e.size);
	(!e.size.trim() || !Number.isInteger(n) || n < 10 || n > 2e3) && (t.size = Ph.size);
	for (let n of ["cols", "rows"]) {
		let r = Number(e[n]);
		(!e[n].trim() || !Number.isFinite(r) || r < 1 || r > 500 || Math.abs(r * 10 - Math.round(r * 10)) > 1e-6) && (t[n] = Ph.cells);
	}
	for (let n of ["shiftX", "shiftY"]) /^-?\d+$/.test(e[n].trim()) || (t[n] = Ph.shift);
	let r = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(r) || r <= 0 || Math.abs(r * 100 - Math.round(r * 100)) > 1e-6) && (t.distance = Ph.distance);
	let i = e.units.trim();
	return (!i || i.length > 6) && (t.units = Ph.units), t;
}
function eg(e, t, n, r) {
	let i = Number(n);
	if (t === "size") return {
		...e,
		size: Vh(i)
	};
	if (t === "cols") return {
		...e,
		size: Vh(r.w / i),
		ax: 0,
		ay: 0
	};
	if (t === "rows") return {
		...e,
		size: Vh(r.h / i),
		ax: 0,
		ay: 0
	};
	if (t === "shiftX") {
		let t = i - (e.ox ?? 0);
		return {
			...e,
			ax: t + Math.round((e.ax - t) / e.size) * e.size
		};
	}
	if (t === "shiftY") {
		let t = i - (e.oy ?? 0);
		return {
			...e,
			ay: t + Math.round((e.ay - t) / e.size) * e.size
		};
	}
	return t === "distance" ? {
		...e,
		distance: i
	} : {
		...e,
		units: n
	};
}
var tg = (e, t) => ({
	...e,
	size: Vh(t.size),
	ax: 0,
	ay: 0
}), ng = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n
});
function rg(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	return {
		...e,
		size: Vh(i / Math.max(1, r))
	};
}
function ig(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	if (!(i >= e.size)) return e;
	let a = t === "x" ? r.x - n.x : r.y - n.y;
	return {
		...e,
		size: Vh(e.size * (i + a) / i)
	};
}
function ag(e, t, n) {
	let r = n ? 5 : 1;
	return t === "ArrowLeft" ? ng(e, -r, 0) : t === "ArrowRight" ? ng(e, r, 0) : t === "ArrowUp" ? ng(e, 0, -r) : t === "ArrowDown" ? ng(e, 0, r) : t === "+" || t === "=" ? {
		...e,
		size: Vh(e.size + 1)
	} : t === "-" || t === "_" ? {
		...e,
		size: Vh(e.size - 1)
	} : null;
}
var og = (e, t) => {
	let n = Uh(e), r = Uh(t);
	return e.size === t.size && n.x === r.x && n.y === r.y && e.distance === t.distance && e.units === t.units;
}, sg = 2e3, cg = 1.5, lg = (e) => Math.round(e * 100) / 100, ug = (e) => Math.min(sg, Math.max(10, e)), dg = (e) => e === 2 || e === 3;
function fg(e) {
	let t = e.exact;
	return {
		type: t.type,
		size: Math.max(1, Math.round(t.size)),
		distance: e.distance ?? 5,
		units: e.units ?? "",
		shiftX: Math.round(t.x + e.ox),
		shiftY: Math.round(t.y + e.oy),
		baseX: e.ox,
		baseY: e.oy,
		visible: !0,
		calibrated: !0,
		exact: t
	};
}
function pg(e, t, n) {
	let r = fg({
		exact: e,
		ox: 0,
		oy: 0
	}), i = Ae(r, {
		i: t,
		j: n
	}), { w: a, h: o } = xt(r);
	return dg(e.type) ? {
		x: i.x,
		y: i.y + o / 4
	} : {
		x: i.x + a / 4,
		y: i.y
	};
}
var mg = (e, t) => {
	let n = Ue(e, t);
	return {
		x: n.x + e.x,
		y: n.y + e.y
	};
};
function hg(e) {
	let t = fg({
		exact: e,
		ox: 0,
		oy: 0
	}), n = S(t, {
		x: 0,
		y: 0
	}), r = null, i = Infinity;
	for (let t = n.i - 1; t <= n.i + 3; t++) for (let a = n.j - 1; a <= n.j + 3; a++) {
		let n = mg(e, pg(e, t, a));
		if (n.x < -.5 || n.y < -.5) continue;
		let o = n.x + n.y;
		o < i && (i = o, r = n);
	}
	return r ?? mg(e, pg(e, 0, 0));
}
function gg(e, t) {
	let n = fg(e), r = S(n, t), i = null, a = Infinity;
	for (let n = r.i - 2; n <= r.i + 2; n++) for (let o = r.j - 2; o <= r.j + 2; o++) {
		let r = mg(e.exact, pg(e.exact, n, o));
		if (r.x < -.5 || r.y < -.5) continue;
		let s = Math.hypot(r.x - t.x, r.y - t.y);
		s < a && (a = s, i = r);
	}
	return i ?? hg(e.exact);
}
function _g(e, t) {
	let n = {
		...e,
		x: 0,
		y: 0
	}, r = Ue(n, pg(n, 1, 1));
	return {
		...e,
		x: t.x - r.x,
		y: t.y - r.y
	};
}
function vg(e) {
	let t = e.baseX ?? 0, n = e.baseY ?? 0, r = e.exact ?? {
		type: e.type,
		size: ye(e),
		x: e.shiftX - t,
		y: e.shiftY - n,
		stretchX: 1,
		stretchY: 1,
		rotation: 0
	}, i = hg(r);
	return {
		exact: r,
		ax: i.x,
		ay: i.y,
		ox: t,
		oy: n,
		distance: e.distance,
		units: e.units.trim()
	};
}
function yg(e, t) {
	return {
		exact: _g({
			type: e,
			size: ug(t.size),
			stretchX: 1,
			stretchY: 1,
			rotation: t.rotation ?? 0
		}, t.a),
		ax: t.a.x,
		ay: t.a.y,
		ox: t.ox,
		oy: t.oy,
		distance: t.distance,
		units: t.units
	};
}
var bg = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n,
	exact: {
		...e.exact,
		x: e.exact.x + t,
		y: e.exact.y + n
	}
});
function xg(e, t) {
	let n = lg(ug(t)), r = n / e.exact.size;
	return {
		...e,
		exact: {
			...e.exact,
			size: n,
			x: e.ax + (e.exact.x - e.ax) * r,
			y: e.ay + (e.exact.y - e.ay) * r
		}
	};
}
function Sg(e) {
	let t = Ue(e, dg(e.type) ? {
		x: 1,
		y: 0
	} : {
		x: 0,
		y: 1
	}), n = Math.hypot(t.x, t.y);
	return {
		x: t.x / n,
		y: t.y / n
	};
}
function Cg(e, t = 4) {
	let { w: n, h: r } = xt(fg(e)), i = Ue(e.exact, dg(e.exact.type) ? {
		x: t * n,
		y: 0
	} : {
		x: 0,
		y: t * r
	});
	return {
		x: e.ax + i.x,
		y: e.ay + i.y
	};
}
function wg(e, t, n = 4) {
	let r = Sg(e.exact), i = (t.x - e.ax) * r.x + (t.y - e.ay) * r.y, a = Cg(e, n), o = Math.hypot(a.x - e.ax, a.y - e.ay);
	return i > 0 && o > 0 ? xg(e, e.exact.size * i / o) : e;
}
function Tg(e, t, n, r) {
	let i = {
		x: t.x - e.ax,
		y: t.y - e.ay
	}, a = {
		x: n.x - e.ax,
		y: n.y - e.ay
	}, o = i.x * i.x + i.y * i.y;
	if (!(o > 0)) return e;
	if (r) return xg(e, e.exact.size * (a.x * i.x + a.y * i.y) / o);
	let s = {
		stretchX: 1,
		stretchY: 1,
		rotation: e.exact.rotation
	}, c = Ie(s, i), l = Ie(s, a), u = e.exact.size / 2, d = Math.abs(c.x) > u ? l.x / c.x : 1, f = Math.abs(c.y) > u ? l.y / c.y : 1, p = dg(e.exact.type);
	if (!(d > 0) || !(f > 0)) return e;
	let m = e.exact.size * (p ? d : f);
	if (m < 10 || m > 2e3) return e;
	let h = e.exact.stretchX * d / (e.exact.stretchY * f);
	if (h > cg || h < 1 / cg) return e;
	let g = Ie(s, {
		x: e.exact.x - e.ax,
		y: e.exact.y - e.ay
	}), _ = Ue(s, {
		x: g.x * d,
		y: g.y * f
	});
	return {
		...e,
		exact: et({
			...e.exact,
			stretchX: e.exact.stretchX * d,
			stretchY: e.exact.stretchY * f,
			x: e.ax + _.x,
			y: e.ay + _.y
		})
	};
}
var Eg = (e, t) => {
	let n = Ie(e.exact, {
		x: t.x - e.ax,
		y: t.y - e.ay
	});
	return Math.hypot(n.x, n.y) >= 2 * e.exact.size - .5;
}, Dg = (e, t) => It(fg(e), t, "vertex");
function Og(e, t) {
	let n = [], r = Math.max(1, ye(e) / 20), i = (e, t) => Math.hypot(e.x - t.x, e.y - t.y) < r;
	for (let a = 0; a < 12; a++) {
		let o = a * Math.PI / 6, s = j(e, S(e, {
			x: t.x + Math.cos(o) * r * 2,
			y: t.y + Math.sin(o) * r * 2
		})), c = s.findIndex((e) => i(e, t));
		if (!(c < 0)) for (let e of [s[(c + 1) % s.length], s[(c + s.length - 1) % s.length]]) {
			let r = Math.hypot(e.x - t.x, e.y - t.y), i = {
				x: (e.x - t.x) / r,
				y: (e.y - t.y) / r
			};
			n.some((e) => Math.hypot(e.x - i.x, e.y - i.y) < .2) || n.push(i);
		}
	}
	return n;
}
var kg = (e) => String(Math.round(e * 10) / 10 || 0);
function Ag(e) {
	let t = ut(e.exact);
	return {
		size: kg(e.exact.size),
		shiftX: kg(t.x + e.ox),
		shiftY: kg(t.y + e.oy),
		distance: String(e.distance),
		units: e.units
	};
}
function jg(e, t, n) {
	let r = {}, i = /^-?\d+(\.\d)?$/, a = Number(e.size);
	(!i.test(e.size.trim()) || a < 10 || a > 2e3) && (r.size = "请输入 10 到 2000 之间的数（最多一位小数）");
	for (let t of ["shiftX", "shiftY"]) i.test(e[t].trim()) || (r[t] = "偏移量最多一位小数（单位：像素）");
	let o = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(o) || o <= 0 || Math.abs(o * 100 - Math.round(o * 100)) > 1e-6) && (r.distance = t.distance);
	let s = e.units.trim();
	return (!s || s.length > n) && (r.units = t.units), r;
}
function Mg(e, t, n) {
	let r = Number(n);
	if (t === "size") return xg(e, r);
	if (t === "shiftX" || t === "shiftY") {
		let n = ut(e.exact), i = t === "shiftX" ? {
			x: r - e.ox - n.x,
			y: 0
		} : {
			x: 0,
			y: r - e.oy - n.y
		};
		return bg(e, i.x, i.y);
	}
	return t === "distance" ? {
		...e,
		distance: r
	} : {
		...e,
		units: n
	};
}
function Ng(e, t, n, r, i) {
	let a = r ? 5 : 1;
	if (!i && t === "ArrowLeft") return bg(e, -a, 0);
	if (!i && t === "ArrowRight") return bg(e, a, 0);
	if (!i && t === "ArrowUp") return bg(e, 0, -a);
	if (!i && t === "ArrowDown") return bg(e, 0, a);
	let o = i ? .1 : 1;
	return n === "Equal" || n === "NumpadAdd" || t === "+" || t === "=" ? xg(e, e.exact.size + o) : n === "Minus" || n === "NumpadSubtract" || t === "-" || t === "_" ? xg(e, e.exact.size - o) : null;
}
var Pg = (e) => ut(et(e.exact));
function Fg(e, t) {
	let n = Pg(e), r = Pg(t), i = (e, t) => Math.abs(e - t) < .005;
	return n.type === r.type && i(n.size, r.size) && i(n.x, r.x) && i(n.y, r.y) && Math.abs(n.stretchX - r.stretchX) < 1e-5 && Math.abs(n.stretchY - r.stretchY) < 1e-5 && Math.abs(n.rotation - r.rotation) < 1e-4 && e.distance === t.distance && e.units === t.units;
}
// src/ui/map-next/grid-tool.ts
var Ig = [
	{
		kind: "square",
		label: "方格",
		icon: "square"
	},
	{
		kind: "rows",
		label: "六边形 尖朝上",
		icon: "hex-rows"
	},
	{
		kind: "cols",
		label: "六边形 平朝上",
		icon: "hex-cols"
	},
	{
		kind: "none",
		label: "无网格",
		icon: "prohibit"
	}
], Lg = 40;
function Rg(e) {
	let t = l(), n = yt(), r = i(), a = z(() => ({
		w: t.current?.width ?? 0,
		h: t.current?.height ?? 0
	})), o = L("square"), s = "square", c = L(null), u = L(null), d = Jt(null), f = L(null), p = L(!0), m = L("orange"), h = L(!1), g = 1, _ = L("equidistant");
	function v(e) {
		_.value = e, C();
	}
	let y = Jt([]), b = L(0), x = () => ({
		kind: o.value,
		left: s,
		calib: c.value ? { ...c.value } : null,
		hex: d.value,
		diagonals: _.value
	}), S = (e, t) => JSON.stringify(e) === JSON.stringify(t);
	function C() {
		let e = x();
		y.value[b.value] && S(y.value[b.value], e) || (y.value = [...y.value.slice(0, b.value + 1), e], b.value = y.value.length - 1);
	}
	function w(e) {
		o.value = e.kind, s = e.left, _.value = e.diagonals, c.value = e.calib ? { ...e.calib } : null, u.value = c.value ? Qh(c.value, a.value) : null, d.value = e.hex, f.value = e.hex ? Ag(e.hex) : null;
	}
	let T = (e) => {
		let t = y.value[e];
		return t ? (b.value = e, w(t), M.value !== "running" && (M.value = "idle"), !0) : !1;
	}, ee = () => T(b.value - 1), E = () => T(b.value + 1), D = z(() => o.value === "rows" || o.value === "cols"), O = z(() => o.value === "square" ? u.value ? $h(u.value) : {} : D.value && f.value ? jg(f.value, {
		distance: Ph.distance,
		units: Ph.units
	}, 6) : {}), te = z(() => {
		let e = y.value[0];
		return e ? o.value !== e.kind || _.value !== e.diagonals ? !0 : o.value === "square" ? !!c.value && !!e.calib && !og(c.value, e.calib) : D.value ? !!d.value && !!e.hex && !Fg(d.value, e.hex) : !1 : !1;
	}), ne = z(() => e.active() && !Object.keys(O.value).length && (o.value === "none" || !t.gridOn || te.value)), re = z(() => e.active() ? o.value === "none" ? "none" : D.value ? d.value ? fg(d.value) : null : c.value ? {
		type: 1,
		distance: c.value.distance,
		units: c.value.units,
		visible: !0,
		calibrated: !0,
		...Wh(c.value)
	} : null : null), ie = z(() => Ih(m.value)), ae = () => {
		let e = t.grid;
		return !!e && e.type !== 0 && (e.calibrated || e.visible);
	}, k = z(() => {
		let e = t.current?._id;
		return e ? Mp[e] ?? ae() : !1;
	}), oe, se = !1;
	function ce(e) {
		let n = t.current?._id;
		n && (se = !0, Np(n, e));
	}
	let le = (e) => {
		c.value = e, u.value = Qh(e, a.value);
	}, ue = (e) => {
		d.value = e, f.value = Ag(e);
	};
	function de(e, t) {
		if (!c.value || !u.value) return;
		let n = {
			...u.value,
			[e]: t
		};
		u.value = n, $h(n)[e] || (c.value = eg(c.value, e, t, a.value), u.value = {
			...Qh(c.value, a.value),
			[e]: t
		});
	}
	function fe(e, t) {
		if (!d.value || !f.value) return;
		let n = {
			...f.value,
			[e]: t
		};
		f.value = n, jg(n, {
			distance: Ph.distance,
			units: Ph.units
		}, 6)[e] || (d.value = Mg(d.value, e, t), f.value = {
			...Ag(d.value),
			[e]: t
		});
	}
	function pe(e) {
		if (e === o.value) return;
		if (M.value === "running" && Ee(), e === "none") {
			s = o.value, o.value = e, M.value !== "running" && (M.value = "idle"), C();
			return;
		}
		let t = o.value === "none" ? s : o.value, n = t === "rows" || t === "cols";
		if (e === t) {
			o.value = e, C();
			return;
		}
		let r = n && d.value ? {
			size: d.value.exact.size,
			a: {
				x: d.value.ax,
				y: d.value.ay
			},
			distance: d.value.distance,
			units: d.value.units,
			ox: d.value.ox,
			oy: d.value.oy
		} : c.value ? {
			size: c.value.size,
			a: Gh(c.value),
			distance: c.value.distance,
			units: c.value.units,
			ox: c.value.ox ?? 0,
			oy: c.value.oy ?? 0
		} : null;
		r && (e === "rows" || e === "cols") && ue(yg(e === "rows" ? g === 3 ? 3 : 2 : g === 5 ? 5 : 4, r)), r && e === "square" && n && le({
			size: Math.min(2e3, Math.max(10, Math.round(r.size))),
			ax: r.a.x,
			ay: r.a.y,
			distance: r.distance,
			units: r.units || "尺",
			...r.ox || r.oy ? {
				ox: r.ox,
				oy: r.oy
			} : {}
		}), o.value = e, M.value !== "running" && (M.value = "idle"), C();
	}
	let me = (e, t) => {
		c.value && le(ng(c.value, e, t));
	}, A = (e, t) => {
		d.value && ue(bg(d.value, e, t));
	}, he = (e, t) => ue(wg(e, t)), ge = (e, t, n) => ue(Tg(e, t, n, p.value));
	function _e(e, t, n, r) {
		if (o.value === "square" && c.value && !r) {
			let t = ag(c.value, e, n);
			if (!t) return !1;
			le(t);
		} else if (D.value && d.value) {
			let i = Ng(d.value, e, t, n, r);
			if (!i) return !1;
			ue(i);
		} else return !1;
		return C(), !0;
	}
	function ve() {
		let e = y.value[0];
		e && (Ee(), w(e), M.value = "idle", C());
	}
	let ye = (e) => {
		m.value = e;
	}, be = () => {
		m.value = Lh(m.value);
	}, xe = () => {
		h.value = !h.value;
	}, j = z(() => {
		let n = t.current, r = t.level;
		if (!e.active() || o.value !== "square" || !n || !r || t.gridOn || te.value) return null;
		let i = $t(t.mapSources, n._id, r._id, "base").find((e) => e.reader === "image");
		if (!i || !a.value.w || !a.value.h) return null;
		let s = Dt(i.name, a.value.w, a.value.h);
		return s ? {
			...s,
			fileName: i.name
		} : null;
	});
	function Se() {
		let e = j.value;
		e && c.value && (le(tg(c.value, e)), C());
	}
	let M = L("idle"), Ce = L(!1), we = null, Te = 0;
	function Ee() {
		we?.abort(), we = null, M.value === "running" && (M.value = "idle");
	}
	async function De(e, r) {
		if (t.base.kind !== "image") return null;
		let i = await t.levelImage(e, r, { player: !1 });
		if (i.state === "asset") {
			let e = n.svc().assets.borrow(i.src);
			try {
				let t = await e.url;
				return t ? await jh(t) : null;
			} finally {
				e.release();
			}
		}
		if (i.state !== "cached" && i.state !== "fetched") return null;
		let a = URL.createObjectURL(i.blob);
		try {
			return await jh(a);
		} finally {
			URL.revokeObjectURL(a);
		}
	}
	async function Oe() {
		let r = t.current, i = t.level;
		if (!e.active() || !D.value || !r || !i || we) return;
		let a = we = new AbortController();
		C(), Te = b.value, M.value = "running", Ce.value = !1;
		let s = () => we === a && !a.signal.aborted && e.active() && t.current?._id === r._id && t.level?._id === i._id;
		try {
			let e = await De(r._id, i._id);
			if (!s()) return;
			if (!e) {
				M.value = "unreadable";
				return;
			}
			let t = {
				width: r.width ?? 0,
				height: r.height ?? 0
			}, c = await Sh(n.svc().mapContent.fileUrl("map-reader-worker.js"), e, a.signal);
			if (!s() || !d.value) return;
			if (!Eh(c)) {
				M.value = "notfound";
				return;
			}
			let l = d.value, u = o.value === "rows", f = Dh(c, e.size, t, g), p = gg({
				...l,
				exact: f
			}, {
				x: l.ax,
				y: l.ay
			});
			ue({
				...l,
				exact: f,
				ax: p.x,
				ay: p.y
			}), o.value = f.type < 4 ? "rows" : "cols", M.value = o.value === "rows" === u ? "found" : "switched", C();
		} catch (e) {
			if (!s()) return;
			console.warn("[trpg-assistant] 自动对齐没跑成", e), M.value = "notfound";
		} finally {
			we === a && (we = null, M.value === "running" && (M.value = "idle"));
		}
	}
	let ke = () => {
		T(Te);
	}, Ae = () => {
		Ce.value = !0, M.value = "idle";
	};
	function N() {
		let n = t.current?._id, r = t.grid;
		g = r?.type ?? 1, _.value = r?.diagonals ?? "equidistant";
		let i = qh(a.value, r);
		if (c.value = i, u.value = Qh(i, a.value), r && r.type >= 2) {
			let e = vg({
				...r,
				distance: r.calibrated ? r.distance : 5,
				units: r.calibrated && r.units.trim() ? r.units : "尺"
			});
			o.value = r.type < 4 ? "rows" : "cols", ue(e);
		} else o.value = "square", d.value = null, f.value = null;
		y.value = [x()], b.value = 0, m.value = "orange", h.value = !1, p.value = !0, M.value = "idle", Ce.value = !1, e.fold(e.narrow());
		let s = Jh(i, a.value), l = i.size;
		if (d.value) {
			let e = d.value, t = Cg(e);
			s = {
				x0: Math.min(e.ax, t.x),
				y0: Math.min(e.ay, t.y),
				x1: Math.max(e.ax, t.x),
				y1: Math.max(e.ay, t.y)
			}, l = e.exact.size;
		}
		setTimeout(() => {
			e.active() && e.focus(s, l, d.value ? {
				...Yh,
				top: Yh.top + Lg,
				bottom: Yh.bottom + Lg
			} : Yh);
		}, 240), se = !1, oe = n ? Mp[n] : void 0, n && !k.value && Np(n, !0);
	}
	function je() {
		Ee();
		let e = t.current?._id;
		e && !se && (oe === void 0 ? Pp(e) : Np(e, oe)), c.value = null, u.value = null, d.value = null, f.value = null, y.value = [], b.value = 0, h.value = !1, M.value = "idle";
	}
	async function Me() {
		if (!ne.value || t.readOnly) return;
		Ee();
		let n = t.undoMark();
		try {
			if (o.value === "none") t.setGrid({ type: 0 });
			else if (o.value === "square") {
				if (!c.value) return;
				t.setGrid({
					...Kh(c.value),
					..._.value === (t.grid?.diagonals ?? "equidistant") ? {} : { diagonals: _.value }
				});
			} else {
				let e = d.value;
				if (!e) return;
				let n = Pg(e);
				t.setGrid({
					...ht(n, {
						x: e.ox,
						y: e.oy
					}),
					exact: n,
					distance: e.distance,
					units: e.units.trim()
				});
			}
			await t.flushGrid();
		} catch (e) {
			r.push("error", `没能应用：${e instanceof Error ? e.message : String(e)}`);
			return;
		}
		y.value = [x()], b.value = 0;
		let i = o.value === "none" ? "已改成无网格" : "网格已校准";
		t.undoToast(i, n) || r.push("success", i), e.exit();
	}
	return {
		img: a,
		kind: o,
		setKind: pe,
		isHex: D,
		diagonals: _,
		setDiagonals: v,
		calib: c,
		calibText: u,
		hex: d,
		hexText: f,
		errors: O,
		touched: te,
		canApply: ne,
		preview: re,
		previewStyle: ie,
		lineColorId: m,
		moreOpen: h,
		locked: p,
		gridShown: k,
		setGridShown: ce,
		setCalibField: de,
		setHexField: fe,
		setCalib: le,
		setHex: ue,
		dragAnchor: me,
		dragHexAnchor: A,
		dragHexEnd: he,
		dragHexCorner: ge,
		record: C,
		undo: ee,
		redo: E,
		key: _e,
		reset: ve,
		setLineColor: ye,
		cycleLineColor: be,
		toggleMore: xe,
		filenameGrid: j,
		applyFilenameGrid: Se,
		auto: M,
		tipClosed: Ce,
		startAuto: Oe,
		stopAuto: Ee,
		revertAuto: ke,
		closeTip: Ae,
		enter: N,
		leave: je,
		apply: Me,
		nearestCorner: Dg
	};
}
// src/ui/map-next/tool-measure.ts
var zg = (e) => {
	let t = 0;
	for (let n = 1; n < e.length; n++) t += Math.hypot(e[n].x - e[n - 1].x, e[n].y - e[n - 1].y);
	return t;
}, Bg = (e, t) => t > 0 ? `占图宽 ${(e / t * 100).toFixed(1)}%` : "比例未校准";
function Vg(e, t, n, r, i = null) {
	if (e.length < 2) return "";
	if (t && i && i.from !== i.to) {
		let n = t.distance || 5, r = Ya(t, e, t.diagonals ?? "equidistant", () => 1, !1, e.map((t, r) => (r === e.length - 1 ? i.to : i.from) / n)).cells;
		return `${M(r, t)}（高差 ${Math.abs(i.to - i.from)}）`;
	}
	return t ? M(Xa(t, e), t, r) : Bg(zg(e), n);
}
function Hg(e, t, n, r) {
	return n ? M(Xa(n, [e, t]), n).replace(/^≈ /, "") : `${(Math.hypot(t.x - e.x, t.y - e.y) / Math.max(1, r) * 100).toFixed(1)}%`;
}
function Ug(e, t, n) {
	let r = [];
	for (let i = 1; i < e.length; i++) {
		let a = i === 1 ? "起点" : `拐点${i - 1}`, o = i === e.length - 1 ? "终点" : `拐点${i}`;
		r.push(`${"①②③④⑤⑥⑦⑧⑨⑩"[i - 1] ?? `(${i})`} ${a} → ${o}：${Hg(e[i - 1], e[i], t, n)}`);
	}
	return r;
}
// src/ui/map-next/lit-pins.ts
var Wg = Jt(null), Gg = (e, t) => {
	Wg.value = {
		scene: e,
		ids: new Set(t),
		seen: !1
	};
}, Kg = () => Wg.value ? (Wg.value = null, !0) : !1, qg = (e) => (e.meta?.group ?? []).join("\0");
function Jg(e, t) {
	let n = e.find((e) => e.id === t), r = n?.meta?.exclusive;
	return !n || !r ? [] : e.filter((e) => e.id !== t && e.meta?.exclusive === r && qg(e) === qg(n)).map((e) => e.id);
}
function Yg(e) {
	let t = (e) => e.meta?.order ?? Infinity, n = e.map((e, t) => ({
		l: e,
		i: t
	})).sort((e, n) => t(e.l) - t(n.l) || e.i - n.i).map((e) => e.l), r = [], i = [];
	for (let e of n) {
		let t = e.meta?.group ?? [];
		if (!t.length) {
			r.push(e.id);
			continue;
		}
		let n = i, a;
		for (let e = 0; e < t.length; e++) a = n.find((n) => n.name === t[e]), a || (a = {
			name: t[e],
			path: t.slice(0, e + 1),
			layers: [],
			children: []
		}, n.push(a)), n = a.children;
		a.layers.push(e.id);
	}
	return {
		root: r,
		groups: i
	};
}
// src/ui/map-next/feature-model.ts
var Xg = {
	place: "point",
	road: "line",
	river: "line",
	region: "area",
	terrain: "area"
};
function Zg(e) {
	if (e.kind && Xg[e.kind]) return Xg[e.kind];
	for (let t of e.features) {
		let e = t.geometry?.type;
		if (e) {
			if (e === "Point" || e === "MultiPoint") return "point";
			if (e === "LineString" || e === "MultiLineString") return "line";
			if (e === "Polygon" || e === "MultiPolygon") return "area";
		}
	}
	return null;
}
var Qg = (e) => e.meta?.geometry !== "no";
function $g(e, t) {
	return {
		id: e.id,
		name: e.name,
		geom: Zg(e),
		color: t,
		count: e.count === void 0 ? e.features.length : e.count
	};
}
var e_ = {
	point: "map-pin",
	line: "path",
	area: "polygon"
}, t_ = (e) => e.normalize("NFKC").trim().toLowerCase(), n_ = (e, t) => At(e, t) || "未命名";
function r_(e, t) {
	let n = Wt(e, t), r = mt(e, t), i = Me(e, t, "");
	return {
		key: Je(e.id, t.id),
		name: n_(e, t),
		...r !== null && r !== n_(e, t) ? { text: r } : {},
		...n ? {
			icon: n.icon,
			iconLevel: n.level
		} : {},
		...i ? { color: i } : {}
	};
}
var i_ = (e, t) => {
	let n = t_(t);
	return !n || t_(e).includes(n);
};
function a_(e, t) {
	let n = tt(e.style.categoryIcons?.[t.id]);
	return {
		id: t.id === "未分类" ? null : t.id,
		name: t.name,
		count: t.count,
		...n ? { icon: n } : {},
		...t.color && !fe(t) ? { color: t.color } : {}
	};
}
var o_ = (e, t) => Oe(e, t ?? "未分类");
function s_(e, t) {
	if (e.name) return e.name;
	if (/^(data|blob):/.test(e.src)) return "内嵌的图片";
	let n = (e.src.split("/").pop() ?? "").trim();
	return n ? /^[0-9a-f]{32,}(\.\w+)?$/i.test(n) ? t(e.src) ?? "图库里的图" : n : "没有贴图";
}
var c_ = "场景物件", l_ = "数据图层", u_ = (e) => `grp:${e.join("\0")}`;
function d_(e, t) {
	let n = e.filter(Qg), r = !!t_(t.q), i = (e) => t.found?.get(e) ?? t.open.has(e), a = (e) => t.found?.get(e) === !1, o = new Map(n.map((e) => [e.id, e])), s = /* @__PURE__ */ new Map(), c = (e) => {
		let n = s.get(e);
		return n || (n = ke(e, t.hidden), s.set(e, n)), n;
	}, l = (e, n, r) => {
		let o = $g(e, t.colors.get(e.id) ?? ""), s = T(e), l = c(e), u = !!t_(n), d = (r, i, a) => r.filter((t) => i || i_(n_(e, t), n)).map((n) => {
			let r = r_(e, n);
			return {
				kind: "item",
				key: r.key,
				layerId: e.id,
				item: r,
				ind: a,
				...ct(e, n, t.hidden)
			};
		}), f = (r, o, s) => {
			let c = o_(e.id, r.id), p = o || i_(r.name, n), m = i(c), h = m || u && !p ? [...r.children.flatMap((e) => f(e, p, s + 1)), ...d(r.own, p, s + 1)] : [];
			if (u && !p && !h.length) return [];
			let g = m || h.length > 0;
			return g && !h.length && h.push({
				kind: "empty",
				key: `empty:${c}`,
				text: "这一类没有要素"
			}), a(c) ? [{
				kind: "cat",
				key: `cat:${c}`,
				layerId: e.id,
				cat: a_(e, r),
				open: !1,
				tri: l.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}] : [{
				kind: "cat",
				key: `cat:${c}`,
				layerId: e.id,
				cat: a_(e, r),
				open: g,
				tri: l.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}, ...h];
		}, p = i_(o.name, n), m = i(e.id), h = m || u && !p ? [...s.top.flatMap((e) => f(e, p, r + 1)), ...d(s.loose, p, r + 1)] : [];
		return u && !p && !h.length ? [] : (m && !h.length && h.push({
			kind: "empty",
			key: `empty:${e.id}`,
			text: "这一层没有要素"
		}), [{
			kind: "layer",
			key: `layer:${e.id}`,
			row: o,
			open: !a(e.id) && (m || u && !p),
			tri: l.layer,
			hasCats: s.top.length > 0,
			ind: r,
			exclusive: !!e.meta?.exclusive
		}, ...a(e.id) ? [] : h]);
	}, u = (e) => {
		let t = e.map((e) => c(o.get(e)).layer);
		return !t.length || t.every((e) => e === "on") ? "on" : t.every((e) => e === "off") ? "off" : "mixed";
	}, d = Yg(n), f = !!t.tiles && t.tiles.rows.length > 0 || !!t.pins && t.pins.rows.length > 0, p = [...d.groups], m = p.find((e) => e.name === "场景物件" && e.path.length === 1);
	f && !m && (m = {
		name: c_,
		path: [c_],
		layers: [],
		children: []
	}, p.push(m)), m && d.root.length && p.unshift({
		name: l_,
		path: [l_],
		layers: d.root,
		children: []
	});
	let h = m ? [] : d.root, g = [], _ = (e) => [...e.layers, ...e.children.flatMap(_)], v = (e) => {
		let n = t.tiles, o = n.hiddenKey, s = (e) => i_(e, t.q), c = n.rows.filter((e) => !r || s(e.name) || s("图块"));
		if (r && !c.length) return [];
		let l = !a(o) && (i(o) || r && !s("图块") && c.length > 0), u = [{
			kind: "tiles",
			key: `tiles:${o}`,
			open: l,
			on: !t.hidden.has(o),
			count: n.rows.length,
			missing: n.missing,
			ind: e
		}];
		if (l) for (let t of c) u.push({
			kind: "tile",
			key: `tile:${t.id}`,
			id: t.id,
			name: t.name,
			ind: e + 1
		});
		return u;
	}, y = (e) => {
		let n = t.pins;
		if (!n || !n.rows.length) return [];
		let o = (e) => i_(e, t.q), s = n.rows.filter((e) => !r || o(e.name) || o("笔记图钉"));
		if (r && !s.length) return [];
		let c = !a(n.hiddenKey) && (i(n.hiddenKey) || r && !o("笔记图钉") && s.length > 0), l = [{
			kind: "pins",
			key: `pins:${n.hiddenKey}`,
			open: c,
			count: n.rows.length,
			ind: e
		}];
		if (c) for (let t of s) l.push({
			kind: "pin",
			key: `pin:${t.id}`,
			id: t.id,
			name: t.name,
			gone: t.gone,
			ind: e + 1
		});
		return l;
	}, b = (e, n) => {
		let i = _(e), s = r && i_(e.name, t.q), c = e.layers.flatMap((e) => l(o.get(e), s ? "" : t.q, n + 1)), d = [], p = g.length;
		for (let t of e.children) b(t, n + 1);
		d.push(...g.splice(p));
		let h = m === e && f ? [...t.tiles && t.tiles.rows.length ? v(n + 1) : [], ...y(n + 1)] : [];
		if (r && !s && !c.length && !d.length && !h.length) return;
		let x = u_(e.path), S = !a(x) && (!t.closedGroups?.has(x) || r), C = e.layers.some((e) => o.get(e)?.meta?.exclusive);
		g.push({
			kind: "group",
			key: x,
			name: e.name,
			path: e.path,
			ind: n,
			open: S,
			tri: u(i),
			layerIds: i,
			exclusive: C,
			scene: m === e
		}), S && g.push(...c, ...d, ...h);
	};
	for (let e of p) b(e, 0);
	for (let e of h) g.push(...l(o.get(e), t.q, 0));
	return g;
}
function f_(e, t, n) {
	if (!n.size) return null;
	if (t) {
		if (n.has(e.id)) return "above";
		for (let r = t.parent; r; r = r.parent) if (n.has(o_(e.id, r.id))) return "above";
	}
	return n.has(t ? o_(e.id, t.id) : e.id) ? "own" : null;
}
// src/ui/map-next/tile-tools.ts
var p_ = /^(trpg-asset\/|https?:|data:|blob:)/, m_ = Xe("map-tile-tools", () => {
	let e = l(), t = bv(), r = i(), a = yt(), o = st({
		src: "",
		name: "",
		natW: 0,
		natH: 0,
		state: "none",
		why: "",
		sizeMode: "orig",
		w: 140,
		h: 140,
		unit: "px",
		rotation: 0,
		continuous: !1,
		lock: !0,
		cardSize: null,
		note: ""
	}), s = L(null), c = L(null);
	function u(t) {
		let n = e.tileOf(t.id)?.name;
		return s_({
			src: t.src,
			...typeof n == "string" && n.trim() ? { name: n.trim() } : {}
		}, e.assetNameOf);
	}
	let d = z(() => t.active === "draw" && t.dMode === "tile"), f = z(() => {
		let t = e.selected;
		return t && t.kind === "tile" ? e.sceneTiles.find((e) => e.id === t.id) ?? null : null;
	}), p = z(() => t.active === "draw" && t.dMode === "select" && !!f.value && !e.readOnly), m = z(() => e.cellPx), h = z(() => e.current ? ve(e.current) : {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	});
	async function g(e, t = "") {
		o.src = e, o.name = t || u({
			id: "",
			src: e
		}), o.state = "loading", o.why = "";
		try {
			let t = p_.test(e) ? await a.svc().assets.url(e) : null;
			if (!t) throw Error("这张贴图现在读不到");
			let n = await v(t, e);
			return o.src === e && (o.natW = n.w, o.natH = n.h, o.state = "ready", !0);
		} catch (t) {
			return o.src === e && (o.state = "failed", o.why = t instanceof Error ? t.message : String(t)), !1;
		}
	}
	async function _(e) {
		let t = await g(e.copy ?? e.src, e.name), n = ce(e.settings.defaultSize);
		return o.cardSize = t ? n : null, o.note = "", t ? n ? n.unit === "grid" && !m.value ? (o.sizeMode = "orig", o.note = "网格没校准，按原图大小放", !0) : (o.sizeMode = "custom", o.unit = n.unit === "grid" ? "grid" : "px", o.w = n.width, o.h = n.height, !0) : (o.sizeMode = "orig", !0) : !1;
	}
	function v(e, t) {
		return new Promise((n, r) => {
			if (/\.(webm|mp4|m4v|ogv|mov)(\?|#|$)/i.test(t)) {
				let t = document.createElement("video");
				t.preload = "metadata", t.muted = !0, t.onloadedmetadata = () => {
					n({
						w: t.videoWidth || 256,
						h: t.videoHeight || 256
					}), t.removeAttribute("src"), t.load();
				}, t.onerror = () => r(/* @__PURE__ */ Error("这段视频读不出来")), t.src = e;
			} else {
				let t = new Image();
				t.onload = () => n({
					w: t.naturalWidth || 256,
					h: t.naturalHeight || 256
				}), t.onerror = () => r(/* @__PURE__ */ Error("这张图读不出来")), t.src = e;
			}
		});
	}
	let y = z(() => {
		if (o.state !== "ready") return null;
		if (o.sizeMode === "orig") return {
			width: o.natW,
			height: o.natH
		};
		let e = Number(o.w), t = Number(o.h);
		if (!(e > 0) || !(t > 0)) return null;
		let n = o.unit === "grid" ? m.value : 1;
		return n ? {
			width: e * n,
			height: t * n
		} : null;
	}), b = z(() => !!y.value && !e.readOnly), x = (e) => e instanceof Error ? e.message : String(e);
	async function S(n, i = !1) {
		let a = y.value;
		if (!a) return !1;
		let c = n;
		if (t.snapOn && !i) {
			let e = t.snapped({
				x: n.x - a.width / 2,
				y: n.y - a.height / 2
			}, i);
			c = {
				x: e.x + a.width / 2,
				y: e.y + a.height / 2
			};
		}
		let l = e.levels.length > 1 && e.level ? [e.level._id] : [], u = e.sceneTiles.filter((e) => e.order[0] === 0).reduce((e, t) => Math.max(e, t.order[1]), 0), d = B();
		try {
			let n = await e.addTile(je({
				id: d,
				src: o.src,
				cx: c.x,
				cy: c.y,
				width: a.width,
				height: a.height,
				rotation: o.rotation,
				levels: l,
				sort: u + 1
			}, h.value));
			s.value = n.key ?? d;
			for (let e of n.notes) r.push("info", e);
			return o.continuous || t.setDrawMode("select"), e.select("tile", d), !0;
		} catch (e) {
			return r.push("error", `没放成：${x(e)}`), !1;
		}
	}
	let C = Jt(null), w = (t) => e.tileOf(t);
	async function T(t, n) {
		let i = w(t);
		if (!i) return r.push("error", "没改成：这个图块已经不在图上了"), !1;
		try {
			return await e.editTiles([{
				id: t,
				patch: Mt(i, h.value, n)
			}]), !0;
		} catch (e) {
			return r.push("error", `没改成：${x(e)}`), !1;
		}
	}
	let ee = () => f.value;
	function E(t) {
		let n = e.sceneTiles.find((e) => e.id === t) ?? null;
		return n || r.push("error", "没改成：这个图块已经不在图上了"), n;
	}
	let D = async (e, t) => {
		let n = E(e);
		return !!n && await T(e, Re(n, t));
	}, O = async (e, t, n) => {
		let r = E(e);
		return !!r && await T(e, We(r, t, n));
	}, te = async (e, t, n) => {
		let r = E(e);
		return !!r && await T(e, Rt(r, t, n));
	};
	function ne(e, t, n) {
		let r = ee();
		if (!r) return;
		let i = n ? m.value ?? 10 : 1;
		T(r.id, {
			...r,
			x: r.x + e * i,
			y: r.y + t * i,
			px: r.px + e * i,
			py: r.py + t * i
		});
	}
	async function re(t, n) {
		let i = E(t);
		if (!i) return !1;
		let a = Math.min(1, Math.max(0, Math.round(n * 100) / 100));
		try {
			return await e.editTiles([{
				id: i.id,
				patch: { alpha: a }
			}]), !0;
		} catch (e) {
			return r.push("error", `没改成：${x(e)}`), !1;
		}
	}
	let ie = z(() => {
		let t = ee();
		return t ? e.sceneTiles.filter((n) => n.order[0] === t.order[0] && (!n.levels.length || !e.level || n.levels.includes(e.level._id))).map((e) => ({
			id: e.id,
			sort: e.order[1]
		})) : [];
	}), ae = z(() => e.current ? P(e.current, e.level?._id) : null), k = z(() => {
		let e = ee();
		return e ? we(e.order[0], ae.value) : null;
	});
	async function oe(t) {
		let n = ee(), i = ae.value;
		if (!n || i === null || k.value === t) return !1;
		try {
			return await e.editTiles([{
				id: n.id,
				patch: { elevation: be(t, i) }
			}]), !0;
		} catch (e) {
			return r.push("error", `没改成：${x(e)}`), !1;
		}
	}
	let se = (e) => {
		let t = ee();
		return !!t && Ot(ie.value, t.id, e).length > 0;
	};
	async function le(t) {
		let n = ee();
		if (!n) return !1;
		let i = Ot(ie.value, n.id, t);
		if (!i.length) return !1;
		try {
			return await e.editTiles(i.map((e) => ({
				id: e.id,
				patch: { sort: e.sort }
			}))), !0;
		} catch (e) {
			return r.push("error", `没改成：${x(e)}`), !1;
		}
	}
	async function ue(t) {
		let i = E(t), a = i ? w(i.id) : null;
		if (!i || !a) return !1;
		let o = B();
		try {
			return await e.addTile(n(a, o, m.value ?? 20, i.order[1] + 1)), e.select("tile", o), !0;
		} catch (e) {
			return r.push("error", `没复制成：${x(e)}`), !1;
		}
	}
	async function de(t) {
		let n = E(t);
		if (!n) return !1;
		let i = !1, a = async (t) => {
			let a = e.undoMark();
			try {
				await e.deleteTiles([n.id], { withNotes: t }), e.selected?.id === n.id && e.clearSelection(), i && e.undoToast("已删除这件图块", a);
			} catch (e) {
				r.push("error", `没删成：${x(e)}`);
			}
		};
		try {
			return i = await np([{
				kind: "embedded",
				scene: e.current?._id ?? "",
				field: "tiles",
				id: n.id
			}], "删除这件图块？", a), !0;
		} catch (e) {
			return r.push("error", `没删成：${x(e)}`), !1;
		}
	}
	async function fe(n) {
		let r = E(n);
		r?.src && (o.sizeMode = "orig", o.rotation = 0, t.setDrawMode("tile"), e.clearSelection(), await g(r.src));
	}
	function pe(n) {
		let r = f.value;
		if (e.readOnly || t.dMode !== "select" || !r) return !1;
		let i = n.ctrlKey || n.metaKey;
		if (!i && (n.key === "Delete" || n.key === "Backspace")) return de(r.id), !0;
		if (!i && n.code === "BracketLeft") return le(n.shiftKey ? "bottom" : "down"), !0;
		if (!i && n.code === "BracketRight") return le(n.shiftKey ? "top" : "up"), !0;
		if (i && n.key.toLowerCase() === "d") return n.preventDefault(), ue(r.id), !0;
		let a = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1]
		}[n.key];
		return !i && a ? (n.preventDefault(), ne(a[0], a[1], n.shiftKey), !0) : !1;
	}
	return {
		pen: o,
		live: C,
		alphaPreview: c,
		labelOf: u,
		penSize: y,
		penReady: b,
		placing: d,
		adjusting: p,
		selTile: f,
		cell: m,
		rect: h,
		justPlaced: s,
		setTexture: g,
		applyPicked: _,
		measure: v,
		place: S,
		commitGeom: T,
		setRot: D,
		setSizeOf: O,
		setCentre: te,
		nudge: ne,
		setAlpha: re,
		stack: le,
		canStack: se,
		band: k,
		fgElev: ae,
		setBand: oe,
		copy: ue,
		remove: de,
		reuse: fe,
		clearPlaced: () => {
			s.value = null;
		},
		onKey: pe
	};
}), h_ = Xe("wall-select", () => {
	let e = l(), t = ro(), n = z(() => {
		if (e.multi.length >= 2) return e.multi.every((e) => e.kind === "wall") ? e.multi.map((e) => e.id) : [];
		let t = e.pickedThing;
		return t?.startsWith("walls:") ? [t.slice(6)] : [];
	}), r = z(() => {
		if (!n.value.length) return [];
		let e = new Set(n.value);
		return t.walls().filter((t) => e.has(t._id));
	}), i = z(() => n.value.length === 1 ? r.value[0] ?? null : null), a = Jt(null), o = Jt(null), c = Jt([]), u = () => {
		a.value = null, o.value = null, c.value = [];
	};
	s(() => n.value.join(), u);
	function d(t) {
		e.clearMulti(), t ? e.openSceneObject("walls", t) : e.clearSelection();
	}
	function f(t) {
		if (t.length < 2) return d(t[0] ?? null);
		e.clearSelection(), e.setMulti(t.map((e) => ({
			kind: "wall",
			id: e
		})));
	}
	async function p() {
		if (e.readOnly || !n.value.length) return !1;
		if (a.value) {
			let e = a.value;
			return a.value = null, t.merge(e);
		}
		let r = [...n.value];
		return await t.removeWalls(r) ? (d(null), !0) : !1;
	}
	return {
		ids: n,
		walls: r,
		one: i,
		dot: a,
		cut: o,
		preview: c,
		reset: u,
		select: d,
		selectMany: f,
		remove: p,
		copy: () => n.value.length && !e.readOnly ? t.copyWalls(n.value) : Promise.resolve(!1)
	};
}), g_ = (e) => !!e && typeof e == "object" && !Array.isArray(e), __ = "adjustDarknessLevel", v_ = (e) => Array.isArray(e.behaviors) ? e.behaviors.filter(g_) : [];
function y_(e) {
	let t = e ? v_(e).find((e) => e.type === __) : void 0;
	if (!t) return null;
	let n = g_(t.system) ? t.system : {};
	return {
		mode: typeof n.mode == "number" ? n.mode : 0,
		modifier: typeof n.modifier == "number" ? n.modifier : 0
	};
}
function b_(e, t) {
	let n = !1;
	return {
		...e,
		behaviors: (e.behaviors ?? []).map((e) => n || !g_(e) || e.type !== __ ? e : (n = !0, {
			...e,
			system: {
				...g_(e.system) ? e.system : {},
				...t
			}
		}))
	};
}
function x_(e, t, n, r, i) {
	return {
		_id: e.region,
		name: r,
		color: "#5b5f8a",
		...i ? { levels: [i] } : {},
		shapes: [{
			type: "polygon",
			hole: !1,
			points: t.flatMap((e) => [Math.round(e.x), Math.round(e.y)])
		}],
		behaviors: [{
			_id: e.behavior,
			type: __,
			disabled: !1,
			system: {
				mode: 0,
				modifier: n
			}
		}]
	};
}
function S_(e) {
	let t = Array.isArray(e?.shapes) ? e.shapes.filter(g_) : [], n = t[0];
	if (t.length !== 1 || !n || n.hole === !0) return null;
	if (n.type === "polygon" && Array.isArray(n.points) && n.points.length >= 6) {
		let e = n.points, t = Array.from({ length: e.length >> 1 }, (t, n) => [e[n * 2], e[n * 2 + 1]]), [r, i] = [t[0], t.at(-1)];
		return r[0] === i[0] && r[1] === i[1] ? t : [...t, r];
	}
	let r = (e) => typeof e == "number" ? e : 0, { x: i, y: a, width: o, height: s } = n;
	return n.type === "rectangle" && r(o) > 0 && r(s) > 0 && !r(n.rotation) && !r(n.anchorX) && !r(n.anchorY) ? [
		[r(i), r(a)],
		[r(i) + r(o), r(a)],
		[r(i) + r(o), r(a) + r(s)],
		[r(i), r(a) + r(s)],
		[r(i), r(a)]
	] : null;
}
function C_(e, t) {
	let { x: n, y: r, width: i, height: a, rotation: o, anchorX: s, anchorY: c, ...l } = e.shapes[0];
	return {
		...e,
		shapes: [{
			...l,
			type: "polygon",
			points: t.slice(0, -1).flatMap((e) => [Math.round(e[0]), Math.round(e[1])])
		}]
	};
}
// src/core/map/stair-edits.ts
var w_ = (e) => !!e && typeof e == "object" && !Array.isArray(e), T_ = (e) => Array.isArray(e) ? e.filter(w_) : [], E_ = (e) => Array.isArray(e) ? e.filter((e) => typeof e == "string" && !!e) : [], D_ = (e) => Array.isArray(e.behaviors) ? e.behaviors : [], O_ = (e, t) => w_(e) && e.type === t && e.disabled !== !0, k_ = (e) => w_(e.system) ? e.system : {}, A_ = (e) => [...E_(k_(e).destinations), ...E_([k_(e).destination])], j_ = (e) => w_(e?.flags) && w_(e.flags["trpg-assistant"]) && e.flags["trpg-assistant"].stair === !0, M_ = (e) => !!e && (j_(e) || D_(e).some((e) => w_(e) && (e.type === "changeLevel" || e.type === "teleportToken"))), N_ = (e) => `Scene.${e.scene}.Region.${e.region}`;
function P_(e, t, n, r) {
	return {
		_id: e.region,
		name: n,
		color: "#8a6a3a",
		...r ? { levels: [r] } : {},
		shapes: [{
			type: "polygon",
			hole: !1,
			points: t.flatMap((e) => [Math.round(e.x), Math.round(e.y)])
		}],
		behaviors: [],
		flags: { [Qt]: { stair: !0 } }
	};
}
var F_ = (e) => `楼梯 ${Math.max(0, ...e.map((e) => Number(/^楼梯 (\d+)$/.exec(String(e.name ?? ""))?.[1] ?? 0))) + 1}`;
function I_(e) {
	let t = (e) => {
		let t = w_(e.elevation) ? e.elevation : {};
		return typeof t.bottom == "number" ? t.bottom : Number(e.sort) || 0;
	};
	return T_(e).map((e, t) => ({
		l: e,
		i: t
	})).sort((e, n) => t(e.l) - t(n.l) || e.i - n.i).map(({ l: e }) => ({
		id: String(e._id),
		name: String(e.name ?? "另一层")
	}));
}
function L_(e, t) {
	let n = I_(e), r = n.findIndex((e) => e.id === t);
	return r < 0 ? null : n[r + 1]?.id ?? n[r - 1]?.id ?? null;
}
function R_(e, t, n) {
	if (!D_(e).some((e) => O_(e, "changeLevel"))) return [];
	let r = E_(e.levels);
	return (r.length ? r : n).filter((e) => e !== t && n.includes(e));
}
function z_(e, t, n, r) {
	let i = D_(e).filter((e) => !O_(e, "changeLevel")), a = D_(e).some((e) => O_(e, "changeLevel")), o = n.length ? a ? D_(e) : [...D_(e), {
		_id: r,
		type: "changeLevel",
		disabled: !1,
		system: { movementActions: [] }
	}] : i;
	return {
		...e,
		levels: [t, ...n.filter((e) => e !== t)],
		behaviors: o
	};
}
function B_(e, t) {
	let n = D_(e).filter((e) => O_(e, "teleportToken")).flatMap(A_).flatMap((e) => D(e, t) ?? []);
	return n.filter((e, t) => n.findIndex((t) => e.scene === t.scene && e.region === t.region) === t);
}
function V_(e, t, n) {
	let r = D_(e), i = r.findIndex((e) => O_(e, "teleportToken"));
	return i < 0 ? {
		...e,
		behaviors: [...r, {
			_id: n,
			type: "teleportToken",
			disabled: !1,
			system: { destinations: [N_(t)] }
		}]
	} : {
		...e,
		behaviors: r.map((e, n) => n === i ? {
			...e,
			system: {
				...k_(e),
				destinations: [...E_(k_(e).destinations), N_(t)]
			}
		} : e)
	};
}
function H_(e, t, n) {
	let r = (e) => {
		let r = typeof e == "string" ? D(e, t) : null;
		return !!r && r.scene === n.scene && r.region === n.region;
	}, i = !1, a = D_(e).flatMap((e) => {
		if (!w_(e) || e.type !== "teleportToken" || !A_(e).some(r)) return [e];
		i = !0;
		let { destination: t, destinations: n, ...a } = k_(e), o = E_(n).filter((e) => !r(e)), s = {
			...e,
			system: {
				...a,
				...Array.isArray(n) ? { destinations: o } : {},
				...typeof t == "string" && !r(t) ? { destination: t } : {}
			}
		};
		return A_(s).length ? [s] : [];
	});
	return i ? {
		...e,
		behaviors: a
	} : e;
}
var U_ = (e) => D_(e).some((t) => O_(t, "changeLevel") && E_(e.levels).length !== 1 || O_(t, "teleportToken") && A_(t).length > 0), W_ = (e, t) => T_(T_(e).find((e) => e._id === t.scene)?.regions).find((e) => e._id === t.region) ?? null;
function G_(e, t, n) {
	return [[t, n], [n, t]].flatMap(([t, n]) => {
		let r = W_(e, t), i = r && H_(r, t.scene, n);
		return r && i !== r ? [{
			scene: t.scene,
			id: t.region,
			doc: i
		}] : [];
	});
}
function K_(e, t) {
	let n = [{
		scene: t.scene,
		id: t.region,
		doc: null
	}];
	for (let r of T_(e)) for (let e of T_(r.regions)) {
		if (r._id === t.scene && e._id === t.region) continue;
		let i = H_(e, String(r._id), t);
		i !== e && n.push({
			scene: String(r._id),
			id: e._id,
			doc: j_(e) && !U_(i) ? null : i
		});
	}
	return n;
}
// src/ui/map-next/light-tool.ts
var q_ = Xe("light-tool", () => {
	let e = yt(), t = l(), n = Ze(), a = i(), o = z(() => ie(n.workspace ? e.svc().rules.get(n.workspace.ruleId)?.family ?? null : null)?.lights ?? []), s = L("dnd5e-torch"), c = z(() => o.value.find((e) => e.id === s.value) ?? o.value[0] ?? null), u = z(() => t.current ? oe(t.current)?.units ?? "" : ""), d = z(() => {
		let e = t.current ? oe(t.current) : null;
		return e && e.distance > 0 ? e.size / e.distance : 20;
	}), f = Jt(null), p = z(() => {
		let e = t.current, n = t.level?._id ?? "";
		if (!e) return [];
		let r = ve(t.asWritten(e));
		return (e.lights ?? []).filter((e) => !Array.isArray(e.levels) || !e.levels.length || e.levels.includes(n)).map((e) => ({
			...e,
			x: e.x - r.x,
			y: e.y - r.y
		}));
	}), m = z(() => t.pickedThing?.startsWith("lights:") ? t.pickedThing.slice(7) : null), h = z(() => p.value.find((e) => e._id === m.value) ?? null), g = z(() => h.value ? r(h.value, o.value, u.value) : null), _ = () => t.current?.tokens ?? [], v = (e) => ({
		_id: `token:${e._id}`,
		x: 0,
		y: 0,
		config: e.light ?? {},
		flags: { [Qt]: { preset: Ee(e).lightPreset } }
	}), y = (e) => {
		let t = e?.config ?? {};
		return Number(t.bright) > 0 || Number(t.dim) > 0;
	}, b = (e) => {
		if (e.startsWith("party:")) {
			let t = e.slice(6), n = ft().stateOfTeam(t).marker?.vision;
			return {
				_id: e,
				x: 0,
				y: 0,
				config: n?.light ?? {},
				flags: { [Qt]: { preset: n?.lightPreset } }
			};
		}
		if (!e.startsWith("token:")) return p.value.find((t) => t._id === e) ?? null;
		let t = _().find((t) => `token:${t._id}` === e);
		return t ? v(t) : null;
	};
	async function x(e) {
		let n = e.find((e) => e.id.startsWith("party:"));
		if (n) return ft().setPartyVision(n.id.slice(6), {
			light: n.light,
			...n.preset ? { lightPreset: n.preset } : {}
		});
		let r = t.current?._id;
		if (!r || t.readOnly) return !1;
		let i = e.flatMap((e) => {
			let t = _().find((t) => t._id === e.id);
			return t ? [{
				scene: r,
				id: e.id,
				token: {
					...Gt(t, { lightPreset: e.preset }),
					light: e.light
				}
			}] : [];
		});
		try {
			return await t.writeTokens(i), !0;
		} catch (e) {
			return a.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let S = (e) => e.flags?.[Qt]?.preset;
	function C(e, t) {
		return x(e.flatMap((e) => {
			let n = e.startsWith("party:"), r = n ? null : _().find((t) => t._id === e);
			if (!n && !r) return [];
			let i = n ? b(e) : v(r);
			if (!t) return [{
				id: e,
				light: {
					...i.config,
					bright: 0,
					dim: 0
				},
				preset: void 0
			}];
			let a = y(i) ? N(i, t, u.value, o.value) : {
				...se(e, {
					x: 0,
					y: 0
				}, t, u.value),
				config: {
					...i.config,
					...se(e, {
						x: 0,
						y: 0
					}, t, u.value).config
				}
			};
			return [{
				id: e,
				light: a.config,
				preset: S(a)
			}];
		}));
	}
	async function w(e, n = []) {
		if (t.readOnly) return !1;
		let r = e.filter((e) => e._id.startsWith("token:") || e._id.startsWith("party:"));
		if (r.length) return x(r.map((e) => ({
			id: e._id.startsWith("token:") ? e._id.slice(6) : e._id,
			light: e.config,
			preset: S(e)
		})));
		try {
			return await t.applySceneBatch("lights", {
				put: e,
				remove: n
			}, { canvas: !0 }), !0;
		} catch (e) {
			return a.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let T = (e) => h.value ? w([e(h.value)]) : Promise.resolve(!1), ee = (e) => T((t) => N(t, e, u.value, o.value)), E = (e) => se(B(), e, c.value, u.value, {
		range: Vp.last ?? xe(c.value),
		level: (t.current?.levels?.length ?? 0) > 1 ? t.level?._id ?? null : null,
		elevation: Number(t.level?.elevation?.bottom) || 0
	});
	function D(e) {
		let t = e ? o.value.find((t) => t.id === r(e, o.value, u.value)) ?? null : c.value, n = e ? Be(e, u.value) : Vp.last ?? xe(c.value), i = t || !o.value.length ? xe(t) : null, a = (e) => Te(e, u.value);
		return {
			bright: a(n.bright),
			dim: a(n.dim),
			fallback: i && {
				bright: a(i.bright),
				dim: a(i.dim)
			},
			changed: !!i && !jt(n, i)
		};
	}
	function O(e) {
		if (e._id.includes(":")) return;
		let t = D(e);
		Hp(t.fallback && !t.changed ? null : Be(e, u.value));
	}
	async function te(e, t) {
		let n = {
			...t.bright === void 0 ? {} : { bright: dt(t.bright, u.value) },
			...t.dim === void 0 ? {} : { dim: dt(t.dim, u.value) }
		};
		if (!e) {
			let e = {
				...Vp.last ?? xe(c.value),
				...n
			};
			return Hp(jt(e, xe(c.value)) ? null : e), !0;
		}
		let r = b(e);
		if (!r) return !1;
		let i = gt(r, {
			...Be(r, u.value),
			...n
		}, u.value);
		return await w([i]) ? (O(i), !0) : !1;
	}
	async function ne(e) {
		if (!e) {
			Hp(null);
			return;
		}
		let t = b(e), n = t ? D(t).fallback : null;
		t && n && await w([gt(t, {
			bright: dt(n.bright, u.value),
			dim: dt(n.dim, u.value)
		}, u.value)]) && !e.includes(":") && Hp(null);
	}
	async function re() {
		let e = m.value;
		return !e || !await w([], [e]) ? !1 : (t.clearSelection(), !0);
	}
	let ae = L(.85), k = z(() => t.current?.regions ?? []), ce = z(() => {
		let e = t.pickedThing?.startsWith("regions:") ? t.pickedThing.slice(8) : null, n = e ? k.value.find((t) => t._id === e) : void 0;
		return n && y_(n) ? n : null;
	}), le = z(() => y_(ce.value));
	async function ue(e, n = [], r = !1) {
		if (t.readOnly) return !1;
		try {
			return await t.applySceneBatch("regions", {
				put: e,
				remove: n
			}, { canvas: r }), !0;
		} catch (e) {
			return a.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let de = z(() => {
		let e = t.pickedThing?.startsWith("regions:") ? t.pickedThing.slice(8) : null, n = e ? k.value.find((t) => t._id === e) : void 0;
		return n && (y_(n) || M_(n)) ? n : null;
	}), fe = z(() => {
		let e = S_(de.value);
		if (!e || !t.current) return null;
		let n = ve(t.asWritten(t.current));
		return e.map(([e, t]) => [e - n.x, t - n.y]);
	}), pe = Jt(null), me = (e) => {
		if (!de.value || !t.current) return Promise.resolve(!1);
		let n = ve(t.asWritten(t.current));
		return ue([C_(de.value, e.map((e) => [e[0] + n.x, e[1] + n.y]))]);
	}, A = (e) => ce.value ? ue([b_(ce.value, e)]) : Promise.resolve(!1);
	async function he(e) {
		let n = k.value.filter((e) => y_(e)).length + 1, r = x_({
			region: B(),
			behavior: B()
		}, e, ae.value, `明暗区 ${n}`, (t.current?.levels?.length ?? 0) > 1 ? t.level?._id ?? null : null);
		return await ue([r], [], !0) ? r._id : null;
	}
	async function ge() {
		let e = ce.value;
		return !e || !await ue([], [e._id]) ? !1 : (t.clearSelection(), !0);
	}
	return {
		find: b,
		carry: C,
		lit: y,
		presetIdFor: (e) => r(e, o.value, u.value),
		rangeFacts: D,
		noteRange: O,
		setRange: te,
		resetRange: ne,
		zonePen: ae,
		regions: k,
		shapeDoc: de,
		zoneDoc: ce,
		selectedZone: le,
		shapeRing: fe,
		shapePreview: pe,
		reshape: me,
		changeZone: A,
		addZone: he,
		removeZone: ge,
		presets: o,
		penId: s,
		pen: c,
		units: u,
		pxPerUnit: d,
		preview: f,
		lights: p,
		selectedId: m,
		selected: h,
		presetOfSelected: g,
		change: T,
		write: w,
		usePreset: ee,
		make: E,
		remove: re
	};
}), J_ = {
	class: "trpg-confirm",
	"data-testid": "delete-group"
}, Y_ = { class: "trpg-confirm__message" }, X_ = ["aria-label"], Z_ = ["disabled"], Q_ = { key: 0 }, $_ = { class: "trpg-confirm__actions" }, ev = /* @__PURE__ */ u({
	__name: "DeleteGroupPage",
	props: {
		lead: {},
		keep: {},
		keepOff: {},
		all: {},
		notes: {},
		go: {},
		onAnswer: { type: Function }
	},
	setup(e) {
		let t = L(e.keepOff ? "all" : "keep");
		return (n, r) => (F(), V("div", J_, [
			R("p", Y_, O(e.lead), 1),
			R("div", {
				class: "tv-how",
				role: "radiogroup",
				"aria-label": e.lead
			}, [R("label", { class: at({ "is-off": !!e.keepOff }) }, [St(R("input", {
				"onUpdate:modelValue": r[0] ||= (e) => t.value = e,
				type: "radio",
				name: "tv-how",
				value: "keep",
				disabled: !!e.keepOff,
				"data-testid": "delete-group-keep"
			}, null, 8, Z_), [[Ct, t.value]]), R("span", null, [Ut(O(e.keep), 1), e.keepOff ? (F(), V("small", Q_, O(e.keepOff), 1)) : De("", !0)])], 2), R("label", null, [St(R("input", {
				"onUpdate:modelValue": r[1] ||= (e) => t.value = e,
				type: "radio",
				name: "tv-how",
				value: "all",
				"data-testid": "delete-group-all"
			}, null, 512), [[Ct, t.value]]), R("span", null, O(e.all), 1)])], 8, X_),
			(F(!0), V(Qe, null, Bt(e.notes ?? [], (e) => (F(), V("p", {
				key: e,
				class: "tv-how__note"
			}, O(e), 1))), 128)),
			R("div", $_, [R("button", {
				class: "trpg-btn",
				type: "button",
				"data-autofocus": "",
				"data-testid": "delete-group-cancel",
				onClick: r[2] ||= (t) => e.onAnswer(null)
			}, "取消"), R("button", {
				class: "trpg-btn trpg-btn--danger",
				type: "button",
				"data-testid": "delete-group-go",
				onClick: r[3] ||= (n) => e.onAnswer(t.value)
			}, O(e.go), 1)])
		]));
	}
}), tv = { class: "mn-form__lead" }, nv = ["aria-label"], rv = [
	"aria-checked",
	"disabled",
	"title",
	"data-testid",
	"onClick"
], iv = { class: "mn-pick__name" }, av = {
	key: 1,
	class: "mn-pick__why"
}, ov = {
	key: 0,
	class: "mn-pick__none"
}, sv = {
	key: 1,
	class: "trpg-field mn-form__newname"
}, cv = ["placeholder", "aria-label"], lv = {
	key: 0,
	class: "trpg-field__err",
	role: "alert"
}, uv = {
	key: 2,
	class: "mn-form__also"
}, dv = { key: 0 }, fv = { class: "mn-form__actions" }, pv = ["disabled"], mv = /* @__PURE__ */ u({
	__name: "MoveToPage",
	props: {
		lead: {},
		choices: {},
		go: {},
		start: {},
		also: {},
		onAnswer: { type: Function }
	},
	setup(e) {
		let n = e, r = L(""), i = L(n.start ?? null), a = L(""), o = L(!1), c = L(null), l = L(n.also?.on ?? !1), u = z(() => {
			let e = r.value.trim().toLowerCase();
			return e ? n.choices.filter((t) => t.naming || t.label.toLowerCase().includes(e)) : n.choices;
		}), d = z(() => !!n.also && i.value !== null && (n.also.when?.(i.value) ?? !0)), f = L(null);
		pt(() => {
			n.start && t(() => f.value?.querySelector("[aria-checked=\"true\"]")?.scrollIntoView({ block: "center" }));
		});
		let p = z(() => n.choices.find((e) => e.key === i.value)?.naming ?? null), m = z(() => p.value?.check(a.value) ?? null);
		s(p, (e) => {
			e && t(() => c.value?.focus());
		});
		function h() {
			o.value = !0, i.value !== null && !m.value && n.onAnswer({
				key: i.value,
				also: d.value && l.value,
				...p.value ? { name: a.value.trim() } : {}
			});
		}
		return (t, s) => (F(), V("form", {
			class: "mn-form",
			"data-testid": "move-to",
			novalidate: "",
			onSubmit: le(h, ["prevent"])
		}, [
			R("p", tv, O(e.lead), 1),
			e.choices.length > 8 ? St((F(), V("input", {
				key: 0,
				"onUpdate:modelValue": s[0] ||= (e) => r.value = e,
				class: "trpg-input mn-form__filter",
				type: "text",
				placeholder: "搜名字…",
				"aria-label": "搜名字",
				"data-autofocus": "",
				"data-testid": "move-to-filter",
				autocomplete: "off"
			}, null, 512)), [[Se, r.value]]) : De("", !0),
			R("ul", {
				ref_key: "list",
				ref: f,
				class: "mn-pick",
				role: "radiogroup",
				"aria-label": e.lead,
				"data-testid": "move-to-list"
			}, [(F(!0), V(Qe, null, Bt(u.value, (e) => (F(), V("li", { key: e.key }, [R("button", {
				type: "button",
				class: "mn-pick__row",
				role: "radio",
				"aria-checked": i.value === e.key,
				disabled: e.here || !!e.why,
				title: e.label,
				style: nt(e.depth ? { paddingLeft: `${8 + Math.min(e.depth, 5) * 14}px` } : void 0),
				"data-testid": `move-to-${e.key || "top"}`,
				onClick: (t) => i.value = e.key
			}, [
				s[5] ||= R("i", {
					class: "mn-pick__dot",
					"aria-hidden": "true"
				}, null, -1),
				e.icon ? (F(), Ge(lt, {
					key: 0,
					name: e.icon,
					size: 16
				}, null, 8, ["name"])) : De("", !0),
				R("span", iv, O(e.label), 1),
				e.here || e.why ? (F(), V("em", av, O(e.here ? "现在在这里" : e.why), 1)) : De("", !0)
			], 12, rv)]))), 128)), u.value.length ? De("", !0) : (F(), V("li", ov, "没有找到「" + O(r.value.trim()) + "」", 1))], 8, nv),
			p.value ? (F(), V("div", sv, [St(R("input", {
				ref_key: "field",
				ref: c,
				"onUpdate:modelValue": s[1] ||= (e) => a.value = e,
				class: "trpg-input",
				type: "text",
				maxlength: "60",
				placeholder: p.value.hint,
				"aria-label": p.value.hint,
				autocomplete: "off",
				"data-testid": "move-to-name",
				onInput: s[2] ||= (e) => o.value = !0
			}, null, 40, cv), [[Se, a.value]]), m.value && o.value ? (F(), V("span", lv, [me(lt, {
				name: "warning",
				size: 14
			}), Ut(O(m.value), 1)])) : De("", !0)])) : De("", !0),
			d.value ? (F(), V("label", uv, [St(R("input", {
				"onUpdate:modelValue": s[3] ||= (e) => l.value = e,
				type: "checkbox",
				"data-testid": "move-to-also"
			}, null, 512), [[_, l.value]]), R("span", null, [Ut(O(n.also.label), 1), !l.value && n.also.off ? (F(), V("small", dv, O(n.also.off), 1)) : De("", !0)])])) : De("", !0),
			R("div", fv, [R("button", {
				class: "trpg-btn",
				type: "button",
				"data-testid": "move-to-cancel",
				onClick: s[4] ||= (t) => e.onAnswer(null)
			}, "取消"), R("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "submit",
				disabled: i.value === null || !!m.value,
				"data-testid": "move-to-go"
			}, O(e.go), 9, pv)])
		], 32));
	}
}), hv = 0, gv = (e) => m({
	key: `move-to:${++hv}`,
	title: e.title,
	component: Lt(mv),
	props: (t) => ({
		lead: e.lead,
		choices: e.choices,
		go: e.go ?? "移到这里",
		...e.start ? { start: e.start } : {},
		...e.also ? { also: e.also } : {},
		onAnswer: t
	})
}, null), _v = (e) => m({
	key: `delete-group:${++hv}`,
	title: e.title,
	component: Lt(ev),
	props: (t) => ({
		lead: e.lead,
		keep: e.keep,
		...e.keepOff ? { keepOff: e.keepOff } : {},
		all: e.all ?? "连里面的一起删",
		notes: e.notes ?? [],
		go: e.go,
		onAnswer: t
	})
}, null);
// src/ui/map-next/pick-place.ts
async function vv(e, t = {}) {
	let n = l(), r = `${n.current?._id}:${n.level?._id ?? ""}`, i = ge(Xt(n.scenes, n.campaignOrder)).flatMap(({ scene: e, depth: n }) => {
		let i = Zt(e), a = i.length > 1;
		return (a ? i : [i[0]]).map((i) => {
			let o = `${e._id}:${i?._id ?? ""}`;
			return {
				key: o,
				label: `${a ? `${e.name} · ${i.name}` : e.name}${o === r && t.same ? t.same : ""}`,
				depth: n,
				icon: "map-trifold",
				...o === r && !t.same ? { here: !0 } : {}
			};
		});
	}), a = await gv({
		title: t.title ?? "移到…",
		lead: e,
		choices: i,
		go: "去放"
	});
	if (!a) return null;
	let o = a.key.indexOf(":");
	return {
		scene: a.key.slice(0, o),
		level: a.key.slice(o + 1)
	};
}
// src/ui/map-next/stair-tool.ts
var yv = Xe("stair-tool", () => {
	let e = l(), t = i(), n = () => e.scenes, r = z(() => e.current), a = (t) => e.pickedThing?.startsWith(`${t}:`) ? e.pickedThing.slice(t.length + 1) : null, o = z(() => {
		let e = a("regions"), t = e ? r.value?.regions?.find((t) => t._id === e) : void 0;
		return t && M_(t) ? t : null;
	}), s = z(() => {
		let e = a("drawings"), t = e ? (r.value?.drawings ?? []).find((t) => t._id === e) : void 0;
		return [
			2,
			21,
			22,
			3
		].includes(Number(t?.flags?.levels?.drawingMode));
	}), c = z(() => r.value ? Zt(r.value).map((e) => e._id) : []), u = z(() => c.value.length > 1 ? e.level?._id ?? null : null), d = z(() => u.value ? I_(Zt(r.value)).filter((e) => e.id !== u.value) : []), m = z(() => o.value && u.value ? R_(o.value, u.value, c.value) : []), h = z(() => o.value && r.value ? B_(o.value, r.value._id).map((e) => {
		let t = n().find((t) => t._id === e.scene), i = !!t?.regions?.some((t) => t._id === e.region);
		return {
			to: e,
			key: `${e.scene}.${e.region}`,
			found: i,
			label: i ? e.scene === r.value._id ? "去 本图另一处" : `去 ${t.name || "另一张图"}` : "那张图还没导入"
		};
	}) : []), g = z(() => m.value.length > 0 || h.value.length > 0);
	async function _(n) {
		if (e.readOnly || !n.length) return !1;
		try {
			return await e.writeRegions(n), !0;
		} catch (e) {
			return t.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let v = (t) => ve(e.asWritten(t));
	async function y(e) {
		let t = r.value;
		if (!t) return null;
		let n = v(t), i = B(), a = u.value, o = P_({ region: i }, e.map((e) => ({
			x: e.x + n.x,
			y: e.y + n.y
		})), F_(t.regions ?? []), a), s = a ? L_(Zt(t), a) : null;
		return a && s && (o = z_(o, a, [s], B())), await _([{
			scene: t._id,
			id: i,
			doc: o
		}]) ? i : null;
	}
	async function b(e) {
		let t = o.value, n = u.value;
		if (!t || !n) return;
		let i = m.value.includes(e) ? m.value.filter((t) => t !== e) : [...m.value, e];
		await _([{
			scene: r.value._id,
			id: t._id,
			doc: z_(t, n, i, B())
		}]);
	}
	async function x(e) {
		o.value && await _(G_(n(), {
			scene: r.value._id,
			region: o.value._id
		}, e));
	}
	async function S() {
		let t = o.value;
		return !t || !await _(K_(n(), {
			scene: r.value._id,
			region: t._id
		})) ? !1 : (e.clearSelection(), !0);
	}
	function C(t, n) {
		let r = bv();
		r.select("draw"), r.setDrawMode("select"), e.clearMulti(), e.openSceneObject("regions", n);
	}
	function w(t) {
		let r = k(n(), t, e.level?._id ?? null);
		if (!r) return;
		e.open(t.scene), r.level && Zt(e.current).length && e.openLevel(r.level);
		let i = ve(e.current), a = p(r.polygons);
		C(t.scene, t.region), e.focusOn({
			x: a.x - i.x,
			y: a.y - i.y
		});
	}
	async function T() {
		let i = r.value, a = o.value;
		if (!i || !a || e.readOnly) return;
		let s = await vv("这个楼梯通到哪张图，选好再点楼梯落在哪", {
			title: "通到…",
			same: "（这张图的另一处）"
		});
		if (!s) return;
		let c = S_(a), l = c?.map((e) => e[0]) ?? [], u = c?.map((e) => e[1]) ?? [], d = oe(i)?.size || 100, p = c ? {
			width: (Math.max(...l) - Math.min(...l)) / d,
			height: (Math.max(...u) - Math.min(...u)) / d
		} : {
			width: 1,
			height: 1
		}, m = bv(), h = ft();
		m.exit(), e.open(s.scene), s.level && e.openLevel(s.level);
		let g = (e, t) => {
			let n = r.value, i = oe(n), a = i?.size || 100, o = p.width * a, s = p.height * a, c = ve(n), l = {
				width: Math.max(1, Math.round(p.width)),
				height: Math.max(1, Math.round(p.height))
			}, u = f({
				x: 0,
				y: 0,
				...l
			}, i), d = h.placeAt(n._id, e, l, t);
			return {
				x: d.x - c.x + (u.width - o) / 2,
				y: d.y - c.y + (u.height - s) / 2,
				width: o,
				height: s
			};
		};
		Of.value = {
			label: String(a.name || "楼梯"),
			size: 1,
			ghost: g,
			run: async (o, s) => {
				let c = r.value, l = n().find((e) => e._id === i._id)?.regions?.find((e) => e._id === a._id);
				if (!c || !l) {
					t.push("error", "原来那个楼梯已经不在了，没有建");
					return;
				}
				let u = g(o, s), d = v(c), f = B(), p = Zt(c).length > 1 ? e.level?._id ?? null : null, m = {
					scene: i._id,
					region: a._id
				}, h = {
					scene: c._id,
					region: f
				}, y = V_(P_({ region: f }, [
					[0, 0],
					[1, 0],
					[1, 1],
					[0, 1]
				].map(([e, t]) => ({
					x: u.x + d.x + e * u.width,
					y: u.y + d.y + t * u.height
				})), F_(c.regions ?? []), p), m, B());
				await _([{
					scene: i._id,
					id: a._id,
					doc: V_(l, h, B())
				}, {
					scene: c._id,
					id: f,
					doc: y
				}]) && C(c._id, f);
			}
		};
	}
	return {
		doc: o,
		oldOne: s,
		floors: d,
		ticked: m,
		links: h,
		linked: g,
		add: y,
		toggleFloor: b,
		unlink: x,
		remove: S,
		open: w,
		connect: T
	};
}), bv = Xe("map-tools", () => {
	let e = l(), t = Rr(), n = x(), r = i(), o = st({
		mode: "none",
		phase: "loading",
		viewportReady: !1,
		hasVector: !1,
		canvasW: 0,
		narrow: !1
	}), c = Jt(null), u = z(() => e.current?.width ?? 0), d = z(() => {
		let t = e.base.kind;
		return o.mode === "base" && o.phase === "ready" && (t === "image" || t === "canvas") && !!e.current?.width && !!e.current.height;
	});
	function f(n) {
		let r = (e) => ({
			ok: !1,
			reason: e
		});
		if (t.onMap) return r("正在挑东西，先收尾或取消");
		if (o.mode === "blank" && n === "draw") return e.readOnly ? r(um) : e.current?.width && e.current.height ? {
			ok: !0,
			reason: ""
		} : r(cm);
		if (o.mode !== "base") return r(cm);
		let i = !!(e.current?.width && e.current.height);
		return o.phase === "unsupported" && !o.hasVector && !(n === "draw" && i) ? r(lm) : n === "fog" ? e.readOnly ? r("只读窗口不能改迷雾") : i && e.inCampaign ? {
			ok: !0,
			reason: ""
		} : r(cm) : n === "measure" ? o.viewportReady ? {
			ok: !0,
			reason: ""
		} : r(cm) : e.readOnly ? r(n === "draw" ? um : dm) : n === "draw" ? i ? {
			ok: !0,
			reason: ""
		} : r(fm) : d.value ? {
			ok: !0,
			reason: ""
		} : r(pm);
	}
	let p = z(() => pp(kp)), m = z(() => mp(kp, kp.activeToolSetId)), h = z(() => m.value.tools.filter((t) => t !== "fog" || !e.readOnly && !!e.inCampaign).map(ip)), g = (e) => {
		p.value.some((t) => t.id === e) && Ap({
			...kp,
			activeToolSetId: e
		});
	}, _ = L(null), v = L(!1), y = L(0), b = st({
		measure: !0,
		draw: !1,
		grid: !1,
		fog: !1
	}), S = z(() => !!_.value && !b[_.value]), C = () => {
		_.value && (b[_.value] = !b[_.value]);
	}, w = L([]), T = L([]), ee = L(!1), D = L(null), O = L(void 0), ne = L("center"), re = z(() => e.gridOn), ie = z(() => !!re.value), ae = z(() => ie.value ? ne.value : "free");
	function k(e) {
		e !== "free" && !ie.value ? r.push("info", mm) : ne.value = e;
	}
	function oe(e) {
		let t = re.value;
		return ae.value === "free" || !t ? e : It(t, e, ae.value);
	}
	let se = z(() => !ee.value && D.value && w.value.length ? [...w.value, D.value] : w.value);
	function ce(t) {
		let n = te(e.sceneObjects.paint.filter((e) => e.collection === "tokens"), t.x, t.y, 0)[0], r = n && e.current ? ft().spot(e.current._id, n.id)?.token : null;
		return r ? Number(r.elevation ?? 0) : a(e.current, e.level?._id);
	}
	let le = z(() => Vg(se.value, re.value, u.value, O.value, se.value.length > 1 ? {
		from: ce(se.value[0]),
		to: ce(se.value.at(-1))
	} : null)), ue = z(() => _.value === "measure" && w.value.length > 0 && !ee.value), de = z(() => Math.max(0, w.value.length - 1)), fe = 0;
	s([se, re], async () => {
		let t = ++fe, n = re.value, r = e.measureRule;
		if (!n || !r || se.value.length < 2) O.value = void 0;
		else try {
			let e = await r(n, se.value);
			t === fe && (O.value = e);
		} catch {
			t === fe && (O.value = void 0);
		}
	});
	function pe() {
		w.value = [], T.value = [], ee.value = !1, D.value = null, O.value = void 0;
	}
	let me = (e) => {
		D.value = oe(e);
	};
	function A(e) {
		let t = oe(e);
		T.value = [], ee.value ? (w.value = [t], ee.value = !1) : w.value = [...w.value, t];
	}
	function he(e) {
		T.value = [], ee.value = !1, w.value = [oe(e)];
	}
	function ge(e) {
		if (!w.value.length) return;
		let t = oe(e);
		w.value = [w.value[0], t], T.value = [], ee.value = !0, D.value = null;
	}
	function _e() {
		let e = w.value[w.value.length - 1];
		e && (T.value = [...T.value, e], w.value = w.value.slice(0, -1), ee.value = !1, D.value = null);
	}
	function ve() {
		let e = T.value[T.value.length - 1];
		e && (T.value = T.value.slice(0, -1), w.value = [...w.value, e]);
	}
	let ye = () => {
		w.value.length >= 2 && (ee.value = !0, T.value = [], D.value = null);
	}, be = z(() => w.value.length > 0), xe = z(() => T.value.length > 0), j = L("area"), Se = L("area"), M = L(null), Ce = Jt(null), we = st({
		point: "common",
		line: "common",
		area: "common"
	}), Te = st({
		point: {},
		line: {},
		area: {}
	}), Ee = (e) => oh(e, we[e], $e(e)), De = (e) => {
		let t = Ee(e);
		return t.find((t) => t.name === Te[e][we[e]]) ?? t[0] ?? null;
	}, Oe = st({
		point: z(() => De("point")?.name ?? ""),
		line: z(() => De("line")?.name ?? ""),
		area: z(() => De("area")?.name ?? "")
	}), ke = st({
		point: ph("point"),
		line: ph("line"),
		area: ph("area")
	}), Ae = z(() => ke.point.icon ? "icon" : "dot"), N = null, je = "trpg-map-pen-icons", Me = L((() => {
		try {
			let e = JSON.parse(localStorage.getItem(je) ?? "[]");
			return Array.isArray(e) ? e.map(tt).filter((e) => !!e).slice(0, 5) : [];
		} catch {
			return [];
		}
	})());
	function Ne(e) {
		if (!e) ke.point.icon && (N = ke.point.icon), delete ke.point.icon;
		else {
			ke.point.icon = e, N = e, Me.value = [e, ...Me.value.filter((t) => t.src !== e.src)].slice(0, 5);
			try {
				localStorage.setItem(je, JSON.stringify(Me.value));
			} catch {}
		}
	}
	function Pe() {
		return N ? (ke.point.icon = N, !0) : !1;
	}
	let Fe = z(() => {
		let t = Oe.point, n = sh("point", t), r = e.sceneLayers.find((e) => e.origin?.type === "drawn" && e.kind === n), i = r ? tt(r.style.categoryIcons?.[t]) : void 0;
		return i ? {
			name: t,
			icon: i
		} : null;
	}), Ie = st({
		point: [],
		line: [],
		area: []
	}), Re = L(!1), Be = L(!0), P = xh(e, ro), Ve = L("line"), F = z(() => _.value === "draw" && j.value === "line" ? De("line")?.wall ?? null : null), He = z(() => Ve.value === "free" && !bh(F.value) && _.value === "draw" && j.value === "line"), Ue = L(!1), We = z(() => _.value === "draw" && (!!F.value || j.value === "select" && Ue.value)), Ge = 1, I = L([]), qe = L([]), R = L(!1), Je = L(null), Ye = z(() => Be.value && ie.value), Xe = z(() => _.value === "draw" && j.value !== "select" && j.value !== "tile" && j.value !== "light" && Se.value !== "point" ? I.value.length : 0), Qe = z(() => e.allLayers.filter((e) => e.origin?.type === "drawn").flatMap((e) => e.features.map((t) => ({
		kind: lh(t.geometry),
		category: ze(e, t),
		difficult: t.properties[oa] === !0
	})))), $e = (e) => {
		let t = uh(e, Qe.value);
		return [...t, ...Ie[e].filter((n) => !t.includes(n) && !eh[e].some((e) => e.name === n))];
	}, et = (e) => [...eh[e].map((e) => e.name), ...$e(e)];
	function nt(e) {
		e && !ie.value ? r.push("info", mm) : Be.value = e;
	}
	let rt = () => nt(!Ye.value), it = (e) => ie.value && Be.value !== e;
	function at(e) {
		j.value !== e && (Ct(() => at(e)) || (Xe.value > 0 && Ln(hm), Ue.value = e === "select" && !!F.value, P.clear(), I.value = [], qe.value = [], U.value = null, Re.value = !1, j.value = e, e !== "select" && e !== "tile" && e !== "light" && (Se.value = e)));
	}
	function ot(e, t) {
		let n = [we[e], ...ah(e)].find((n) => oh(e, n, $e(e)).some((e) => e.name === t));
		!n || n === we[e] && De(e)?.name === t || e === Se.value && Ct(() => ot(e, t)) || lt(e, () => {
			we[e] = n, Te[e][n] = t;
		});
	}
	function ct(e, t) {
		we[e] !== t && (e === Se.value && Ct(() => ct(e, t)) || lt(e, () => {
			we[e] = t, Re.value = !1;
		}));
	}
	function lt(e, t) {
		let n = De(e)?.wall;
		t();
		let r = De(e)?.wall;
		e === Se.value && n !== r && ((n || r) && I.value.length && (Ln(hm), I.value = [], qe.value = []), P.clear());
	}
	let ut = (e, t) => {
		Object.assign(ke[e], t);
	}, dt = () => {
		Re.value = !0;
	}, pt = () => {
		Re.value = !1;
	};
	function mt(e, t) {
		let n = ch(t);
		return n ? (et(e).includes(n) || (Ie[e] = [...Ie[e], n]), Re.value = !1, n) : null;
	}
	function ht(e) {
		let t = mt(Se.value, e);
		if (!t) return;
		let n = Se.value, r = eh[n].some((e) => e.name === t) ? "common" : "custom";
		we[n] = r, Te[n][r] = t;
	}
	function gt(t) {
		let n = e.current, r = e.level;
		if (!n) return [];
		let i = r && e.levels.length > 1 ? r._id : void 0, a = e.allLayers.find((e) => e.scene === n._id && e.level === i && e.source?.key === `drawn:${t}`);
		return a ? a.features.map((e) => String(e.properties?.name ?? "")) : [];
	}
	function _t(e) {
		at("select"), Je.value = null, D.value = null, R.value = !1, bn(e);
	}
	function vt(e, t) {
		let n = vh(re.value, e, Ye.value, t);
		return R.value = n.snapped, n.pt;
	}
	function yt(e, t, n) {
		Ge = n;
		let r = F.value;
		if (!r) return vt(e, t);
		let i = P.snap(e, r, {
			alt: t,
			zoom: n,
			grid: Ye.value,
			chain: I.value
		});
		return R.value = !t && i !== e, i;
	}
	let B = !1, xt = null, St = () => !!P.origin.value && !bh(P.origin.value.preset) && I.value.length >= 2;
	function Ct(e) {
		return St() ? (Gt().then((t) => {
			t && e();
		}), !0) : !1;
	}
	let wt = Jt(null), Et = Jt(null), Dt = z(() => _.value === "draw" && j.value === "line" && bh(F.value) ? F.value : null), Ot = z(() => He.value || !!Dt.value), kt = () => P.origin.value ?? (e.current ? {
		scene: e.current._id,
		level: e.level?._id ?? null
	} : null), jt = (e, t) => ({
		at: e,
		tolerance: 12 / Ge,
		grid: Ye.value && !t
	}), Mt = z(() => {
		let e = Dt.value, t = kt(), n = Et.value, r = wt.value, i = I.value[0];
		if (!e || !t) return null;
		let a;
		if (n) a = {
			from: yt(n.from, n.alt, Ge),
			to: yt(n.to, n.alt, Ge)
		};
		else if (!r) return null;
		else if (i) a = {
			from: i,
			to: yt(r.p, r.alt, Ge)
		};
		else if (r.alt) return null;
		else a = { at: r.p };
		let o = ro().previewDoorway(a, e, jt(t, !!(n?.alt ?? r?.alt)));
		return o ? "error" in o ? {
			...o.ghost,
			taken: [],
			why: Ki[o.error]
		} : {
			...o.door,
			taken: o.path ?? [],
			why: ""
		} : null;
	});
	async function Nt(e, t) {
		let n = P.origin.value;
		if (n && !B && bh(n.preset)) {
			B = !0;
			try {
				let r = await ro().addDoorway(e, n.preset, {
					...jt(n, t),
					locked: P.options.locked
				});
				if (!r) return;
				if ("error" in r) {
					r.error !== "failed" && (P.note.value = Ki[r.error]);
					return;
				}
				I.value = [], qe.value = [], P.clear(), Yt(r.id);
			} finally {
				B = !1;
			}
		}
	}
	function Ft(e, t, n) {
		P.note.value = "";
		let r = I.value[0];
		if (r) {
			let n = yt(e, t, Ge);
			Math.hypot(n.x - r.x, n.y - r.y) >= 2 && Nt({
				from: r,
				to: n
			}, t);
			return;
		}
		P.begin(n);
		let i = kt();
		!t && i && ro().previewDoorway({ at: e }, n, jt(i, t)) ? Nt({ at: e }, t) : (qe.value = [], I.value = [yt(e, t, Ge)]);
	}
	function Rt(e, t, n) {
		let r = Dt.value;
		Et.value = null, r && !B && (P.note.value = "", P.begin(r), I.value = [], Nt({
			from: yt(e, n, Ge),
			to: yt(t, n, Ge)
		}, n));
	}
	let zt = "wall";
	s(F, (e) => {
		e && j.value === "line" && (zt = e);
	});
	function V() {
		if (_.value !== "draw" && Hn("draw"), _.value !== "draw") return;
		at("line"), ct("line", "tactic");
		let e = Ee("line").find((e) => e.wall === zt);
		e && ot("line", e.name);
	}
	let Bt = (e) => {
		r.push("info", Ki[e]);
	}, Vt = z(() => F.value ? St() : gh(Se.value, Xe.value)), Ht = Jt(null), Ut;
	function Wt(e) {
		Ht.value = [...e], clearTimeout(Ut), Ut = setTimeout(() => {
			Ht.value = null;
		}, 700);
	}
	function Gt() {
		return xt ??= Kt().finally(() => {
			xt = null;
		});
	}
	async function Kt() {
		let e = P.origin.value;
		if (!e || B) return !1;
		let t = [...I.value];
		if (t.length < 2 || e.owner !== (Ze().owner?.ownerKey ?? "")) return I.value = [], qe.value = [], P.clear(), t.length < 2;
		B = !0;
		try {
			let n = e.preset === "oneway" ? P.options.side : void 0;
			return await ro().drawWalls(t, e.preset, {
				at: e,
				...n ? { side: n } : {},
				...P.options.height ? { height: P.options.height } : {}
			}) ? (I.value = [], qe.value = [], P.clear(), P.options.continuous[we[Se.value]] && Wt(t), !0) : !1;
		} finally {
			B = !1;
		}
	}
	function Yt(t = "") {
		D.value = null, R.value = !1, !P.options.continuous[we[Se.value]] && (at("select"), t && e.openSceneObject("walls", t));
	}
	function Xt(e, t, n) {
		if (He.value || B) return;
		if (bh(n)) {
			Ge = t.zoom, Ft(e, t.alt, n);
			return;
		}
		let r = yt(e, t.alt, t.zoom), i = I.value.at(-1);
		P.note.value = "", i ? Math.hypot(r.x - i.x, r.y - i.y) < 2 || (qe.value = [], I.value.length >= 3 && t.toFirst !== null && yh(t.toFirst, t.touch) ? (I.value = [...I.value, I.value[0]], Gt().then((e) => {
			e && Yt();
		})) : I.value = [...I.value, r]) : (P.begin(n), qe.value = [], I.value = [r]);
	}
	function Zt(e, t) {
		let n = F.value, r = Di(e, 5 / t);
		r.length < 2 || B || (n && P.begin(n), qe.value = [], I.value = r, tn());
	}
	function Qt(e, t) {
		if (j.value === "select" || j.value === "tile" || j.value === "light") return;
		let n = F.value;
		if (n) {
			Xt(e, {
				...t,
				zoom: t.zoom ?? Ge
			}, n);
			return;
		}
		if (He.value) return;
		if (o.mode === "base" && !d.value) {
			r.push("info", `${fm}；现在只能画战术类型的墙`);
			return;
		}
		if (!De(Se.value)) {
			r.push("info", "先新建一个类型，再画");
			return;
		}
		let i = vt(e, t.alt);
		Se.value === "point" ? nn(en("point", [i]), [i]) : Se.value === "area" && I.value.length >= 3 && t.toFirst !== null && yh(t.toFirst, t.touch) ? tn() : (qe.value = [], I.value = [...I.value, i]);
	}
	let $t = (e) => {
		let t = JSON.parse(JSON.stringify(ke[e]));
		return t.icon || delete t.icon, t;
	};
	function en(t, n) {
		let i = De(t);
		if (!i) return r.push("info", "先新建一个类型，再画"), null;
		let a = i.name, o = i.layer;
		if (i.darkness) return q_().addZone(n).then((t) => {
			t && (at("select"), e.clearMulti(), e.openSceneObject("regions", t));
		}), null;
		try {
			let r = e.drawFeature(o, _h(t, n), {
				name: hh(mh(a), gt(o)),
				category: a,
				[Pt]: $t(t),
				...i.difficult ? { [oa]: !0 } : {}
			});
			return e.select(o, r), r;
		} catch (e) {
			return r.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), null;
		}
	}
	function tn() {
		let e = Se.value;
		if (F.value) {
			St() && Gt().then((e) => {
				e && Yt();
			});
			return;
		}
		if (e === "point" || j.value === "select" || j.value === "tile" || j.value === "light" || !gh(e, I.value.length)) return;
		let t = [...I.value], n = en(e, t);
		I.value = [], qe.value = [], nn(n, e === "area" ? [...t, t[0]] : t);
	}
	function nn(t, n) {
		t && (D.value = null, R.value = !1, Je.value = null, P.options.continuous[we[Se.value]] ? (e.clearSelection(), Wt(n)) : (at("select"), bn(t), matchMedia("(pointer: coarse)").matches || (M.value = t)));
	}
	let rn = () => {
		qe.value = [...qe.value, ...[...I.value].reverse()], I.value = [], P.note.value = "";
	};
	function an() {
		let e = I.value[I.value.length - 1];
		e && (qe.value = [...qe.value, e], I.value = I.value.slice(0, -1));
	}
	function on() {
		let e = qe.value[qe.value.length - 1];
		e && (qe.value = qe.value.slice(0, -1), I.value = [...I.value, e]);
	}
	function sn() {
		let t = e.selected;
		t && t.kind !== "party" && t.id.includes("/") && !e.featureAt(t.id) && e.clearSelection();
	}
	function cn(e) {
		let t = (e) => e.slice(0, Math.max(0, e.indexOf("/"))), n = U.value;
		e.key && n && t(e.key) !== t(n) && e.key.slice(t(e.key).length) === n.slice(t(n).length) && (U.value = e.key);
		for (let t of e.notes) r.push("info", t);
	}
	let ln = (e) => {
		if (U.value && e.length) {
			let t = U.value;
			for (let [n, r] of e) t = t.split(n).join(r);
			U.value = t;
		}
	};
	async function un() {
		try {
			ln((await e.undoDraw()).rekeyed);
		} catch (e) {
			r.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function dn() {
		try {
			ln((await e.redoDraw()).rekeyed);
		} catch (e) {
			r.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function fn() {
		I.value.length ? an() : (qe.value = [], await un(), sn());
	}
	async function H() {
		qe.value.length ? on() : I.value.length || (await dn(), sn());
	}
	let pn = z(() => I.value.length > 0 || e.drawHistory.past.length > 0), mn = z(() => qe.value.length > 0 || I.value.length === 0 && e.drawHistory.future.length > 0), U = L(null), hn = L(null), gn = L(!1), _n = L(!1);
	s(U, () => {
		hn.value = null;
	});
	let vn = z(() => {
		let t = U.value, n = t ? e.featureAt(t) : null;
		return !t || !n ? null : {
			key: t,
			kind: lh(n.feature.geometry),
			name: At(n.layer, n.feature) || "未命名",
			layerName: n.layer.name,
			moved: e.featureMoved(t),
			hasNote: E(n.feature.properties.note).length > 0,
			style: qt(n.feature.properties._style) ?? {},
			follow: Ke(n.layer, n.feature, Rm(e.sceneLayers).get(n.layer.id) ?? Fm[0])
		};
	});
	s(vn, (e) => {
		U.value && !e && (U.value = null);
	});
	let yn = (t) => {
		_.value === "draw" && j.value === "select" && (U.value = null, e.select("tile", t));
	}, bn = (t) => {
		if (_.value !== "draw" || j.value !== "select") return;
		U.value = t;
		let n = t ? e.featureAt(t) : null;
		t && n ? e.select(Tt(n.layer), t) : e.clearSelection();
	};
	s(() => e.selected?.id ?? null, (t) => {
		if (_.value !== "draw" || j.value !== "select") return;
		let n = t ? e.paneOf(e.selected) : null, r = n?.kind === "feature" ? n.id : null;
		U.value !== r && (U.value = r);
	});
	let xn = z(() => j.value === "select" ? vn.value?.kind ?? null : Se.value);
	function Sn(t, n) {
		try {
			cn(e.editFeatureProps(t, { [Pt]: n }));
		} catch (e) {
			r.push("error", `没能改外观：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function Cn(t) {
		let n = e.featureAt(t), r = e.base;
		if (!n || !r || !n.feature.geometry) return null;
		let i = bt(r, n.layer);
		return i ? {
			geometry: n.feature.geometry,
			toPx: i,
			fromPx: Le(r, n.layer)
		} : null;
	}
	function wn(t, n) {
		try {
			cn(e.reshapeFeature(t, n));
		} catch (e) {
			r.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function Tn() {
		let t = U.value;
		if (t && vn.value?.moved) try {
			cn(e.restoreFeatureAt(t));
		} catch (e) {
			r.push("error", `没能恢复：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	let En = 0, Dn = () => {
		En &&= (r.dismiss(En), 0);
	};
	function On(t) {
		let n = e.featureAt(t);
		if (!n || e.readOnly) return;
		let i = At(n.layer, n.feature) || "未命名", a = E(n.feature.properties.note).length > 0, o = e.heldOf({
			kind: "feature",
			layer: n.layer.id,
			feature: String(n.feature.id)
		}), s = o.map((e) => e.note).filter((t) => e.visibleById.has(t)), c = (n) => {
			let o = e.undoMark();
			try {
				e.deleteFeatureAt(t, { withNotes: n });
			} catch (e) {
				r.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`);
				return;
			}
			U.value === t && (U.value = null), Dn(), e.undoToast(_m(i, a && !n), o, s.length && !n ? { actions: [{
				label: "看笔记",
				run: () => e.spotNotes(s)
			}] } : {});
		};
		!o.length && !a ? c(!1) : np([{
			kind: "feature",
			layer: n.layer.id,
			feature: String(n.feature.id)
		}], `删除「${i}」？`, c).catch((e) => r.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	async function kn() {
		let t = e.multi.length;
		if (e.readOnly || t < 2) return;
		if (e.multi.some((e) => e.kind === "wall")) {
			e.multi.every((e) => e.kind === "wall") && await h_().remove();
			return;
		}
		let n = e.current?._id ?? "";
		await np(e.multi.map((e) => e.kind === "tile" ? {
			kind: "embedded",
			scene: n,
			field: "tiles",
			id: e.id
		} : {
			kind: "feature",
			layer: e.id.slice(0, e.id.indexOf("/")),
			feature: e.id.slice(e.id.indexOf("/") + 1)
		}), `删除 ${t} 个？`, async (n) => {
			let i = e.undoMark();
			try {
				await e.batchDelete({ withNotes: n });
			} catch (e) {
				r.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`);
				return;
			}
			Dn(), e.undoToast(`已删除 ${t} 个`, i);
		}).catch((e) => r.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	function W(t) {
		if (!e.featureAt(t) || e.readOnly || (_.value !== "draw" && Hn("draw"), _.value !== "draw")) return;
		at("select"), bn(t);
		let n = e.featurePoint(t);
		n && e.focusOn(n);
	}
	function An(t) {
		e.readOnly || (_.value !== "draw" && Hn("draw"), _.value === "draw" && (at("select"), Ue.value = !0, h_().select(t)));
	}
	function jn(t) {
		e.readOnly || (_.value !== "draw" && Hn("draw"), _.value === "draw" && (at("select"), e.clearMulti(), e.openSceneObject("lights", t)));
	}
	function Mn(t) {
		e.readOnly || (_.value !== "draw" && Hn("draw"), _.value === "draw" && (at("select"), yn(t)));
	}
	function Nn(t) {
		if (!e.readOnly) try {
			let n = e.undoMark(), i = e.duplicate(t.map((e) => ({
				kind: "feature",
				id: e
			})));
			for (let e of i.notes) r.push("info", e);
			let a = i.keys[0] ? e.featureAt(i.keys[0]) : null;
			i.keys.length === 1 && a ? _.value === "draw" && j.value === "select" ? bn(i.keys[0]) : e.select(Tt(a.layer), i.keys[0]) : e.setMulti(i.keys.map((e) => ({
				kind: "feature",
				id: e
			}))), e.undoToast(i.keys.length === 1 ? "已复制" : `已复制 ${i.keys.length} 个`, n);
		} catch (e) {
			r.push("error", `没能复制：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function Pn() {
		U.value && On(U.value);
	}
	function Fn() {
		let e = U.value, t = hn.value, n = e ? Cn(e) : null;
		if (!e || t === null || !n || !n.fromPx) return;
		let i = si(n.geometry, t === "" ? [] : t.split(",").map(Number));
		"refused" in i ? r.push("info", i.refused) : (hn.value = null, wn(e, i.geometry));
	}
	let G = Rg({
		active: () => _.value === "grid",
		narrow: () => o.narrow,
		focus: (e, t, n) => {
			let r = c.value;
			r && !r.enlarge(t, 40, 48, e, n) && r.reveal(e, n);
		},
		fold: (e) => {
			b.grid = e;
		},
		exit: () => Bn()
	}), In = z(() => Xe.value > 0 ? "stroke" : _.value === "grid" && G.touched.value ? "grid" : null), Ln = (e) => {
		r.push("info", e, { ms: 2e3 });
	};
	function Rn() {
		if (Ct(Rn)) return;
		let e = In.value;
		Bn(), e === "stroke" ? Ln(hm) : e === "grid" && Ln(gm);
	}
	function zn() {
		pe(), P.clear(), Ue.value = !1, I.value = [], qe.value = [], U.value = null, Re.value = !1, Ie.point = [], Ie.line = [], Ie.area = [], R.value = !1, Je.value = null, v.value = !1, _.value === "grid" && G.leave();
	}
	function Bn() {
		_.value && (zn(), Dn(), _.value = null, e.local && (e.local.ui.tool = null), e.toolGate = null);
	}
	function Vn(t) {
		f(t).ok && e.local && (e.local.ui.picking && e.stopPicking(), zn(), _.value = t, e.local.ui.tool = t, e.toolGate = Wn, t === "grid" && G.enter());
	}
	function Hn(e) {
		if (_.value === e || !f(e).ok || Ct(() => Hn(e))) return;
		let t = In.value;
		_.value &&= (zn(), Dn(), null), Vn(e), t === "stroke" ? Ln(hm) : t === "grid" && Ln(gm);
	}
	function Un() {
		if (Ct(Un)) return;
		let e = In.value;
		Bn(), e === "stroke" && Ln(hm);
	}
	function Wn(e, t) {
		let n = _.value;
		return n ? Ct(e) ? !1 : t === "level" ? n === "grid" ? (G.stopAuto(), !0) : n === "measure" ? (pe(), !0) : (U.value = null, Xe.value > 0 && (I.value = [], qe.value = [], Ln(hm)), !0) : (Rn(), !0) : !0;
	}
	s(() => e.current?._id, () => {
		_.value && Rn();
	}), s(() => _.value && o.phase !== "loading" ? f(_.value) : null, (e) => {
		e && !e.ok && Rn();
	});
	let Gn = (e) => {
		for (let t of e.composedPath()) {
			if (!(t instanceof HTMLElement)) continue;
			if (t.classList.contains("mn-shell") || t.classList.contains("trpg-window")) break;
			let e = t.tagName;
			if (e === "INPUT" || e === "TEXTAREA" || e === "SELECT" || t.isContentEditable) return !0;
			let n = t.getAttribute("role");
			if (n === "menu" || n === "listbox" || n === "dialog" || n === "combobox" && t.getAttribute("aria-expanded") === "true") return !0;
		}
		return !1;
	};
	function Kn(e) {
		e.code === "Space" && (v.value = !1);
	}
	function qn(t, n, r) {
		if (n === "Escape") return e.local?.ui.picking ? (e.stopPicking(), !0) : Kg() ? !0 : e.selected ? (e.clearSelection(), !0) : !1;
		if (n === "Delete" && !r) {
			let t = e.selected;
			return !t || t.kind === "party" || !t.id.includes("/") || !e.featureAt(t.id) || e.readOnly ? !1 : (On(t.id), !0);
		}
		return r && n.toLowerCase() === "z" ? t.shiftKey ? e.drawHistory.future.length ? (dn().then(sn), !0) : !1 : e.drawHistory.past.length ? (e.undoDraw().then(sn), !0) : !1 : r && n.toLowerCase() === "y" && e.drawHistory.future.length ? (dn().then(sn), !0) : !1;
	}
	function Jn(r) {
		if (r.defaultPrevented || n.isOpen || Gn(r)) return !1;
		let i = r.key;
		if (t.onMap) return i !== "Escape" || r.isComposing || r.keyCode === 229 ? !1 : (e.overlapCard ? e.closeOverlap() : t.cancel(), !0);
		let a = r.ctrlKey || r.metaKey;
		if (e.multi.length >= 2 && !a && !r.altKey && (i === "Escape" || i === "Delete" || i === "Backspace")) return i === "Escape" ? (e.clearMulti(), !0) : !e.readOnly && (kn(), !0);
		let o = _.value;
		if (!o && Gf(r)) return !0;
		if (!a && !r.altKey) {
			let t = i.length === 1 ? i.toLowerCase() : "", n = t ? {
				m: "measure",
				d: "draw",
				g: "grid",
				f: "fog"
			}[t] : void 0;
			if (n) return !h.value.some((e) => e.id === n) || !f(n).ok ? !1 : (o === n ? Un() : Hn(n), !0);
			if (t === "w") return !h.value.some((e) => e.id === "draw") || !f("draw").ok ? !1 : (o === "draw" && j.value === "line" && F.value ? Un() : V(), !0);
			if (t === "v" && o === "draw") return at("select"), !0;
			if (t === "t" && o === "draw" && !e.readOnly) return at("tile"), !0;
		}
		if (!o) return qn(r, i, a);
		if (o === "draw" && m_().onKey(r)) return !0;
		if (o === "draw" && j.value === "select" && yv().doc && (i === "Delete" || i === "Backspace")) return yv().remove(), !0;
		if (o === "draw" && j.value === "select" && q_().selectedZone && (i === "Delete" || i === "Backspace")) return q_().removeZone(), !0;
		if (o === "draw" && j.value === "select" && q_().selectedId && (i === "Delete" || i === "Backspace")) return q_().remove(), !0;
		if (o === "draw" && j.value === "select" && h_().ids.length) {
			let e = h_();
			if (a && !r.shiftKey && i.toLowerCase() === "d") return r.preventDefault(), e.copy(), !0;
			if (i === "Delete" || i === "Backspace") return e.remove(), !0;
			if (i === "Escape") return e.select(null), !0;
		}
		if (o === "draw" && j.value === "select" && a && !r.shiftKey && i.toLowerCase() === "d") {
			r.preventDefault();
			let t = e.multi.length >= 2 ? e.multi.filter((e) => e.kind === "feature").map((e) => e.id) : U.value ? [U.value] : [];
			return t.length && Nn(t), !0;
		}
		if (r.code === "Space" && !a) return v.value = !0, !0;
		if (i === "Escape") return Re.value ? (Re.value = !1, !0) : o === "draw" && (j.value === "tile" || j.value === "light") ? (at("select"), !0) : (o === "draw" && Xe.value ? rn() : o === "draw" && hn.value !== null && vn.value?.kind !== "point" ? hn.value = null : o === "measure" && w.value.length ? pe() : Bn(), !0);
		if (i === "Enter") return o === "measure" && ue.value ? (ye(), !0) : o === "draw" && Xe.value ? (tn(), !0) : o === "grid" && (G.canApply.value && G.apply(), !0);
		if (i === "Backspace" || i === "Delete") return o === "measure" && i === "Backspace" && ue.value ? (_e(), !0) : o === "draw" && Xe.value && i === "Backspace" ? (an(), !0) : o === "draw" && j.value === "select" && U.value ? (hn.value === null ? Pn() : Fn(), !0) : i === "Backspace";
		if (a && i.toLowerCase() === "z") {
			let e = r.shiftKey;
			return o === "draw" ? (e ? H() : fn(), !0) : o === "measure" ? (e ? ve() : _e(), !0) : (e ? G.redo() : G.undo(), !0);
		}
		return a && i.toLowerCase() === "y" ? o === "grid" ? (G.redo(), !0) : o === "draw" ? (H(), !0) : o === "measure" && (ve(), !0) : !(o !== "grid" || a || !G.key(i, r.code, r.shiftKey, r.altKey));
	}
	let Yn = z(() => !!e.local?.ui.picking);
	return {
		env: o,
		setEnv: (e) => {
			Object.assign(o, e);
		},
		bridge: c,
		registerBridge: (e) => {
			c.value = e ? Lt(e) : null;
		},
		availability: f,
		sets: p,
		activeSet: m,
		visibleTools: h,
		chooseSet: g,
		active: _,
		spaceDown: v,
		viewTick: y,
		benchFolded: b,
		benchOpen: S,
		toggleBench: C,
		partyLocked: z(() => !!_.value),
		mPts: w,
		mDone: ee,
		hover: D,
		mLive: se,
		mText: le,
		mSnap: ne,
		mSnapEff: ae,
		mPending: ue,
		mSegs: de,
		canMeasureUndo: be,
		canMeasureRedo: xe,
		setMeasureSnap: k,
		clearMeasure: pe,
		measureHover: me,
		measureClick: A,
		measureBegin: he,
		measureDragEnd: ge,
		measureUndo: _e,
		measureRedo: ve,
		finishMeasure: ye,
		dMode: j,
		dKind: Se,
		born: M,
		dragging: Ce,
		hoverPointKey: Je,
		pickExistingPoint: _t,
		benchKind: xn,
		dType: Oe,
		dStyle: ke,
		customOpen: Re,
		drawnFound: Qe,
		customTypes: $e,
		typeNames: et,
		dSet: we,
		setTypes: Ee,
		setType: ot,
		setTypeSet: ct,
		wallPen: P,
		wallPreset: F,
		dShape: Ve,
		freeDraw: He,
		showWalls: We,
		penPoint: yt,
		drawFreehand: Zt,
		openingGhost: Mt,
		pointer: wt,
		doorDrag: Et,
		dragDraw: Ot,
		dragOpening: Rt,
		wallNote: Bt,
		canFinishStroke: Vt,
		flash: Ht,
		setStyle: ut,
		penLook: Ae,
		penRecent: Me,
		penFollow: Fe,
		setPenIcon: Ne,
		usePenIcon: Pe,
		openCustom: dt,
		closeCustom: pt,
		addDrawType: ht,
		setSelStyle: Sn,
		snapOn: Ye,
		snapAvail: ie,
		snapFor: it,
		snapHit: R,
		dPts: I,
		strokeN: Xe,
		toggleSnap: rt,
		setSnap: nt,
		setDrawMode: at,
		drawClick: Qt,
		finishStroke: tn,
		cancelStroke: rn,
		popPoint: an,
		undoStep: fn,
		redoStep: H,
		canUndo: pn,
		canRedo: mn,
		snapped: vt,
		sel: U,
		selVertex: hn,
		boxMode: gn,
		addMode: _n,
		deleteMulti: kn,
		editObject: W,
		editWall: An,
		editLight: jn,
		editTile: Mn,
		duplicateFeatures: Nn,
		deleteVertex: Fn,
		selInfo: vn,
		selectTile: yn,
		selectFeature: bn,
		selFrame: Cn,
		commitReshape: wn,
		restoreSelected: Tn,
		deleteSelected: Pn,
		deleteFeature: On,
		placing: Yn,
		grid: G,
		calib: G.calib,
		calibText: G.calibText,
		hexText: G.hexText,
		calibErrors: G.errors,
		calibTouched: G.touched,
		canApply: G.canApply,
		preview: G.preview,
		previewStyle: G.previewStyle,
		lineColorId: G.lineColorId,
		moreOpen: G.moreOpen,
		img: G.img,
		filenameGrid: G.filenameGrid,
		gridShown: G.gridShown,
		setGridShown: G.setGridShown,
		setCalibField: G.setCalibField,
		setCalib: G.setCalib,
		dragAnchor: G.dragAnchor,
		setLineColor: G.setLineColor,
		cycleLineColor: G.cycleLineColor,
		toggleMore: G.toggleMore,
		resetCalib: G.reset,
		applyFilenameGrid: G.applyFilenameGrid,
		applyCalib: G.apply,
		pendingKind: In,
		select: Hn,
		exit: Un,
		forceExit: Bn,
		onKey: Jn,
		onKeyUp: Kn
	};
});
export { zm as $, ss as $n, Sp as $t, Sg as A, Ru as An, ji as Ar, bm as At, Qm as B, rd as Bn, Jr as Br, Lp as Bt, Ug as C, rf as Cn, ao as Cr, om as Ct, Og as D, dd as Dn, bi as Dr, Tm as Dt, Eg as E, fd as En, ca as Er, wm as Et, Ih as F, Gu as Fn, $r as Fr, mm as Ft, ah as G, Tl as Gn, Ir as Gr, rp as Gt, nh as H, Qu as Hn, Ur as Hr, Up as Ht, rg as I, Hu as In, ii as Ir, km as It, Um as J, Ic as Jn, xp as Jt, fh as K, Hc as Kn, Fr as Kr, bp as Kt, ig as L, Uu as Ln, ai as Lr, Am as Lt, Fh as M, zu as Mn, Ai as Mr, Sm as Mt, Nh as N, Bu as Nn, ti as Nr, xm as Nt, dg as O, ld as On, Gi as Or, Yp as Ot, Gh as P, Vu as Pn, Qr as Pr, ym as Pt, Rm as Q, ms as Qn, hp as Qt, Hh as R, Wu as Rn, ni as Rr, Kp as Rt, Wg as S, of as Sn, co as Sr, sm as St, Ig as T, pd as Tn, oa as Tr, jm as Tt, ch as U, Fu as Un, oi as Ur, Ap as Ut, eh as V, nd as Vn, qr as Vr, Wp as Vt, lh as W, $ as Wn, Kr as Wr, kp as Wt, Gm as X, hs as Xn, yp as Xt, Hm as Y, gs as Yn, Cp as Yt, Xm as Z, fs as Zn, mp as Zt, Zg as _, Df as _n, Mo as _r, Qp as _t, gv as a, Mf as an, is as ar, Xp as at, Kg as b, Ef as bn, To as br, im as bt, b_ as c, Ff as cn, Zo as cr, rm as ct, m_ as d, kf as dn, Yo as dr, Pm as dt, ip as en, cs as er, Ym as et, l_ as f, Af as fn, Go as fr, Mm as ft, d_ as g, Cf as gn, Ro as gr, $p as gt, o_ as h, Sf as hn, Ho as hr, Dm as ht, _v as i, If as in, rs as ir, Vm as it, Cg as j, Lu as jn, Wi as jr, Cm as jt, Dg as k, cd as kn, Bi as kr, Jp as kt, y_ as l, jf as ln, Qo as lr, vm as lt, f_ as m, Tf as mn, Bo as mr, Om as mt, yv as n, tp as nn, $o as nr, qm as nt, q_ as o, Nf as on, ts as or, Zp as ot, e_ as p, gf as pn, Uo as pr, em as pt, Fm as q, Lc as qn, Rr as qr, vp as qt, vv as r, Xf as rn, es as rr, Wm as rt, M_ as s, Pf as sn, Xo as sr, nm as st, bv as t, np as tn, os as tr, Bm as tt, h_ as u, Of as un, qo as ur, tm as ut, s_ as v, yf as vn, Fo as vr, qp as vt, Hg as w, yd as wn, ro as wr, Nm as wt, Gg as x, _f as xn, xo as xr, am as xt, Jg as y, wf as yn, Eo as yr, Em as yt, Zm as z, id as zn, ei as zr, Gp as zt };
