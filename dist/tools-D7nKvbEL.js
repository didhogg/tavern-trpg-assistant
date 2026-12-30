import { $a as e, Ad as t, Af as n, Al as r, Ba as i, Bi as a, Bl as o, Ca as s, Co as c, Cs as l, Cu as u, D as d, Da as f, Dd as p, Di as m, Dl as h, Ed as g, Ei as _, El as v, Ep as y, Ft as b, G as x, Ga as S, Gf as C, Gi as w, Ha as T, Hc as E, Hi as D, Id as O, J as k, Ja as ee, Jl as te, K as ne, Ki as A, Kr as re, Ld as j, Mt as ie, Nt as ae, Oa as oe, Od as se, Ol as ce, Op as M, Pp as le, Pt as ue, Qa as de, Qf as N, R as fe, Ro as pe, Rp as me, Rr as he, Sa as ge, So as _e, Sp as ve, Su as ye, Ta as be, Tl as xe, To as Se, Tu as P, Ua as F, Ui as I, Up as Ce, Vl as we, Vp as Te, Vr as Ee, Wa as De, Wp as L, Ya as R, Yl as Oe, Za as ke, Zl as Ae, Zr as je, _l as Me, _n as Ne, _o as Pe, _t as Fe, _u as Ie, ad as Le, ai as Re, an as ze, ao as Be, ap as Ve, ar as z, ba as He, bl as Ue, bn as We, bo as Ge, bt as Ke, bu as qe, cn as Je, co as Ye, cs as B, d as Xe, df as Ze, dl as Qe, dn as $e, dr as et, du as tt, eo as nt, eu as rt, fn as it, fo as at, gd as ot, gl as st, gn as ct, go as lt, hn as ut, ho as dt, hu as ft, i as pt, io as mt, ir as ht, jl as gt, jp as V, ka as _t, kd as vt, kl as yt, lf as bt, lo as xt, lu as St, mn as Ct, mo as wt, n as Tt, no as Et, nr as Dt, o as Ot, oo as kt, or as At, ou as jt, pn as Mt, po as Nt, pr as Pt, qa as Ft, qi as It, ql as Lt, rd as Rt, ro as zt, rp as Bt, rr as Vt, sd as Ht, so as Ut, sr as Wt, su as Gt, t as Kt, to as qt, tr as Jt, tu as Yt, u as Xt, ud as Zt, ul as Qt, ur as $t, uu as en, vf as tn, vn as nn, vo as rn, wf as H, wu as an, xa as on, xn as sn, xo as cn, xs as ln, xu as un, yn as dn, za as fn, zd as pn, zl as mn } from "./Checkbox-Clsz7lxw.js";
import { f as U, r as hn } from "./data-OTiWca5F.js";
import { P as gn } from "./home-D0emz6eh.js";
import { $ as _n, At as vn, Bt as yn, C as bn, Ct as xn, D as Sn, Dt as Cn, Et as wn, F as Tn, Ft as En, Gt as Dn, H as On, Ht as W, I as kn, It as An, J as jn, K as Mn, Kt as Nn, L as Pn, Mt as Fn, N as G, O as In, Ot as Ln, Q as Rn, Rt as zn, St as Bn, T as Vn, Tt as Hn, U as Un, Ut as Wn, V as Gn, Vt as K, Wt as Kn, X as qn, Z as Jn, _t as Yn, a as Xn, at as Zn, bt as Qn, c as $n, d as er, ft as tr, g as nr, gt as rr, h as ir, ht as ar, it as or, j as sr, jt as cr, kt as lr, l as ur, lt as dr, m as fr, mt as pr, nt as mr, o as hr, p as gr, pt as _r, q as vr, r as yr, rt as br, s as xr, st as Sr, t as Cr, tt as wr, u as Tr, ut as Er, v as Dr, vt as Or, w as kr, x as Ar, xt as jr, yt as Mr, z as Nr } from "./Image-BcYup0Pn.js";
import { C as Pr, D as Fr, E as Ir, F as Lr, H as Rr, I as zr, M as Br, N as Vr, O as Hr, V as Ur, a as Wr, c as Gr, f as Kr, h as qr, i as Jr, m as Yr, p as Xr, s as Zr, u as Qr } from "./extent-D4JpcwEn.js";
// src/stores/pick.ts
function $r(e) {
	if (e.to.kind === "note" || e.to.kind === "spot" || e.to.kind === "quick") throw Error(`「${e.name}」不能关联`);
	return e.to;
}
var ei = (e, t) => new Promise((n) => {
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
function ti(e) {
	let t = V(null), n = V([]), r = M(!1), i = M(""), a = M(""), o = M(!1), s = null;
	function c() {
		let e = t.value;
		t.value = null, n.value = [], r.value = !1, i.value = "", a.value = "", s = null, o.value = !1, e?.ended?.();
	}
	function l(e, n, r = "page") {
		u(), t.value = e, s = n, o.value = r === "map";
	}
	function u() {
		let e = s;
		c(), e?.();
	}
	function d(e) {
		t.value === e && c();
	}
	function f(e) {
		let n = t.value?.state(e) ?? null;
		return n === null ? "" : n === "here" ? "已经在这里" : n === "self" ? "就是它自己" : n.no;
	}
	let p = g(() => new Set(n.value.map((e) => e.key))), m = g(() => t.value?.lost() ?? null), h = g(() => !!t.value && n.value.length > 0 && !r.value && !m.value);
	function _(e) {
		n.value = n.value.filter((t) => t.key !== e), i.value = "";
	}
	function v(e) {
		let o = t.value;
		o && !r.value && (a.value = "", p.value.has(e.key) ? _(e.key) : f(e.key) || (n.value = o.many ? [...n.value, e] : [e], i.value = ""));
	}
	function y(e) {
		return !t.value || r.value || f(e.key) ? !1 : (n.value = [e], i.value = "", !0);
	}
	async function b() {
		let a = t.value, o = e.version.value;
		if (!a || !h.value) return !1;
		r.value = !0, i.value = "";
		try {
			await a.finish(n.value);
		} catch (e) {
			return t.value === a && (r.value = !1, i.value = `没存上：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		return t.value === a && e.version.value === o && u(), !0;
	}
	return N([e.version, e.page], () => {
		t.value && u();
	}, { flush: "sync" }), N(() => t.value?.has ? n.value.filter((e) => !t.value.has(e.key)) : [], (e) => {
		if (!e.length) return;
		let t = new Set(e.map((e) => e.key));
		n.value = n.value.filter((e) => !t.has(e.key)), a.value = `${e.map((e) => `「${e.name}」`).join("")}已经不在了，去掉了`;
	}), {
		job: t,
		onMap: o,
		picked: n,
		keys: p,
		busy: r,
		error: i,
		note: a,
		lost: m,
		ready: h,
		start: l,
		cancel: u,
		left: d,
		why: f,
		toggle: v,
		only: y,
		drop: _,
		finish: b
	};
}
var ni = Se("pick", () => ti({
	version: le(pt(), "contextVersion"),
	page: le(k(), "page")
})), ri = (e) => e * Math.PI / 180, ii = (e) => Math.round(e * 100) / 100, ai = (e, t) => ii(Math.atan2(t.y - e.y, t.x - e.x) * 180 / Math.PI);
function oi(e, t, n, r) {
	let i = n.x - t.x, a = n.y - t.y, o = Math.hypot(i, a);
	if (e === "circle") return o > 0 ? {
		type: "circle",
		x: t.x,
		y: t.y,
		radius: o
	} : null;
	if (e === "cone") return o > 0 ? {
		type: "cone",
		x: t.x,
		y: t.y,
		radius: o,
		angle: r.angle ?? 53.13,
		rotation: ai(t, n),
		curvature: r.curvature ?? "round"
	} : null;
	if (e === "line") return o > 0 ? {
		type: "line",
		x: t.x,
		y: t.y,
		length: o,
		width: r.widthPx,
		rotation: ai(t, n)
	} : null;
	let s = Math.max(Math.abs(i), Math.abs(a)), c = r.square === !1 ? Math.abs(i) : s, l = r.square === !1 ? Math.abs(a) : s;
	return c > 0 && l > 0 ? {
		type: "rectangle",
		x: i < 0 ? t.x - c : t.x,
		y: a < 0 ? t.y - l : t.y,
		width: c,
		height: l,
		rotation: 0
	} : null;
}
function si(e, t, n, r) {
	return e === "circle" ? {
		type: "circle",
		x: t.x,
		y: t.y,
		radius: n
	} : e === "cone" ? {
		type: "cone",
		x: t.x,
		y: t.y,
		radius: n,
		angle: r.angle ?? 53.13,
		rotation: 0,
		curvature: r.curvature ?? "round"
	} : e === "line" ? {
		type: "line",
		x: t.x,
		y: t.y,
		length: n,
		width: r.widthPx,
		rotation: 0
	} : {
		type: "rectangle",
		x: t.x,
		y: t.y,
		width: n,
		height: r.square === !1 ? r.height ?? n : n,
		rotation: 0
	};
}
function ci(e, t, n) {
	return n > 0 ? e.type === "circle" ? t === "radius" ? {
		...e,
		radius: n
	} : e : e.type === "cone" ? t === "radius" || t === "length" ? {
		...e,
		radius: n
	} : t === "angle" ? {
		...e,
		angle: Math.min(359, n)
	} : e : e.type === "line" ? t === "length" ? {
		...e,
		length: n
	} : t === "width" ? {
		...e,
		width: n
	} : e : t === "side" ? {
		...e,
		width: n,
		height: n
	} : t === "width" ? {
		...e,
		width: n
	} : t === "height" ? {
		...e,
		height: n
	} : e : e;
}
var li = (e) => e.type === "rectangle" && Math.abs(e.width - e.height) < .01, ui = (e) => String(Math.round(e * 10) / 10);
function di(e, t, n) {
	return t ? `${ui(e * t.unitsPerPx)} ${t.unit}`.trim() : `${ui(n > 0 ? e / n * 100 : 0)}% 图宽`;
}
var fi = (e, t, n) => t ? e / t.unitsPerPx : n * e / 100, pi = (e, t, n) => t ? e * t.unitsPerPx : n > 0 ? e / n * 100 : 0;
function mi(e, t, n) {
	let r = (e) => di(e, t, n);
	return e.type === "circle" ? `半径 ${r(e.radius)}` : e.type === "cone" ? `长 ${r(e.radius)} · ${ui(e.angle)}°` : e.type === "line" ? `长 ${r(e.length)} × 宽 ${r(e.width)}` : li(e) ? `边长 ${r(e.width)}` : `${r(e.width)} × ${r(e.height)}`;
}
function hi(e, t) {
	return w([e], t, (e, t) => [e, t]);
}
function gi(e) {
	if (e.type !== "rectangle") return {
		x: e.x,
		y: e.y
	};
	let t = typeof e.anchorX == "number" || typeof e.anchorY == "number", n = t ? e.anchorX ?? 0 : .5, r = t ? e.anchorY ?? 0 : .5, i = t ? e.x : e.x + e.width / 2, a = t ? e.y : e.y + e.height / 2, o = ri(e.rotation), s = Math.cos(o), c = Math.sin(o), l = (.5 - n) * e.width, u = (.5 - r) * e.height;
	return {
		x: i + l * s - u * c,
		y: a + l * c + u * s
	};
}
function _i(e) {
	if (e.type === "circle") return {
		move: {
			x: e.x,
			y: e.y
		},
		aim: {
			x: e.x + e.radius,
			y: e.y
		}
	};
	if (e.type === "cone") {
		let t = ri(e.rotation);
		return {
			move: {
				x: e.x,
				y: e.y
			},
			aim: {
				x: e.x + Math.cos(t) * e.radius,
				y: e.y + Math.sin(t) * e.radius
			}
		};
	}
	if (e.type === "line") {
		let t = ri(e.rotation);
		return {
			move: {
				x: e.x,
				y: e.y
			},
			aim: {
				x: e.x + Math.cos(t) * e.length,
				y: e.y + Math.sin(t) * e.length
			}
		};
	}
	let t = typeof e.anchorX == "number" || typeof e.anchorY == "number", n = t ? e.anchorX ?? 0 : .5, r = t ? e.anchorY ?? 0 : .5, i = t ? e.x : e.x + e.width / 2, a = t ? e.y : e.y + e.height / 2, o = ri(e.rotation), s = Math.cos(o), c = Math.sin(o), l = (t, o) => {
		let l = (t - n) * e.width, u = (o - r) * e.height;
		return {
			x: i + l * s - u * c,
			y: a + l * c + u * s
		};
	};
	return {
		move: l(.5, .5),
		aim: l(1, 1)
	};
}
function vi(e, t, n) {
	return {
		...e,
		x: e.x + t,
		y: e.y + n
	};
}
function yi(e, t, n = !1) {
	if (e.type === "circle") return {
		...e,
		radius: Math.max(1, Math.hypot(t.x - e.x, t.y - e.y))
	};
	if (e.type === "cone") {
		let n = Math.max(1, Math.hypot(t.x - e.x, t.y - e.y));
		return {
			...e,
			radius: n,
			rotation: ai(e, t)
		};
	}
	if (e.type === "line") {
		let n = Math.max(1, Math.hypot(t.x - e.x, t.y - e.y));
		return {
			...e,
			length: n,
			rotation: ai(e, t)
		};
	}
	let r = typeof e.anchorX == "number" || typeof e.anchorY == "number", i = r ? e.anchorX ?? 0 : .5, a = r ? e.anchorY ?? 0 : .5, o = r ? e.x : e.x + e.width / 2, s = r ? e.y : e.y + e.height / 2, c = ri(e.rotation), l = Math.cos(c), u = Math.sin(c), d = o + -i * e.width * l - -a * e.height * u, f = s + -i * e.width * u + -a * e.height * l, p = t.x - d, m = t.y - f, h = Math.max(1, p * l + m * u), g = Math.max(1, -p * u + m * l), _ = n ? Math.max(h, g) : h, v = n ? Math.max(h, g) : g;
	return r && e.anchorX === 0 && e.anchorY === 0 ? {
		...e,
		x: d,
		y: f,
		width: _,
		height: v
	} : {
		...e,
		x: d,
		y: f,
		width: _,
		height: v,
		rotation: 0,
		anchorX: 0,
		anchorY: 0
	};
}
var bi = (e, t) => e.reduce((e, n) => n[0].reduce((e, [n, r]) => Math.max(e, Math.hypot(n - t.x, r - t.y)), e), 0), xi = (e) => {
	let t = ri(e.rotation), n = Math.cos(t), r = Math.sin(t), i = e.x + e.width / 2, a = e.y + e.height / 2;
	return [
		[-1, -1],
		[1, -1],
		[1, 1],
		[-1, 1]
	].map(([t, o]) => [i + t * e.width / 2 * n - o * e.height / 2 * r, a + t * e.width / 2 * r + o * e.height / 2 * n]);
};
function Si(e, t) {
	return t ? e.filter((e) => Pt({
		type: "segment",
		c: [
			e.p1.x,
			e.p1.y,
			e.p2.x,
			e.p2.y
		]
	}, t)) : e;
}
function Ci(e, t, n) {
	if (!(t > 0) || !n.length) return null;
	let r = sn(e, t + 1, n, void 0, "sight").map((e) => [e.x, e.y]);
	return r.length >= 3 && It([[[...r, r[0]]]]) > 1 ? r : null;
}
function wi(e, t) {
	return e.length ? t.filter((t) => It(A(e, xi(t))) > .5).map((e) => e.key) : [];
}
function Ti(e) {
	let t = hi(e.shape, e.cell);
	if (!t.length) return {
		raw: t,
		fill: [],
		dashed: [],
		clipped: !1,
		covered: []
	};
	let n = gi(e.shape), r = e.walls ? Si(e.walls, e.known) : null, i = r ? Ci(n, bi(t, n), r) : null, a = i ? A(t, i) : t, o = !!i && Math.abs(It(a) - It(t)) > 1, s = e.known ? a.filter((t) => !Pt({
		type: "area",
		polygons: [t]
	}, e.known)) : [];
	return s.length && (a = a.filter((e) => !s.includes(e))), {
		raw: t,
		fill: a,
		dashed: o || s.length ? t : [],
		clipped: o,
		covered: wi(a, e.tokens)
	};
}
function Ei(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let a of e) for (let [e, o] of a[0] ?? []) e < t && (t = e), e > r && (r = e), o < n && (n = o), o > i && (i = o);
	return t <= r ? {
		x: t,
		y: n,
		width: r - t,
		height: i - n
	} : null;
}
// src/ui/map-next/tool-select.ts
var Di = (e) => Array.isArray(e) && typeof e[0] == "number", Oi = (e) => e.type === "Polygon" || e.type === "MultiPolygon", ki = (e) => JSON.parse(JSON.stringify(e));
function Ai(e, t) {
	if (e.type === "GeometryCollection") return;
	let n = (r, i, a, o) => {
		Di(r) ? t(r, i, Oi(e) && a >= 4 && o === a - 1) : Array.isArray(r) && r.forEach((e, t) => n(e, [...i, t], r.length, t));
	};
	n(e.coordinates, [], 0, 0);
}
function ji(e, t) {
	let n = [];
	return Ai(e, (e, r, i) => {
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
function Mi(e, t, n) {
	if (!t.length) return n;
	let r = e;
	for (let e = 0; e < t.length - 1; e++) r = r[t[e]];
	return r[t[t.length - 1]] = n, e;
}
var Ni = (e, t) => t.reduce((e, t) => e[t], e);
function Pi(e, t, n) {
	if (e.type === "GeometryCollection") return e;
	let r = ki(e), i = [...n], a = Mi(r.coordinates, t, i);
	if (Oi(e) && t.length && t[t.length - 1] === 0) {
		let e = Ni(a, t.slice(0, -1));
		e.length >= 4 && (e[e.length - 1] = [...n]);
	}
	return {
		...r,
		coordinates: a
	};
}
function Fi(e, t, n, r, i) {
	if (e.type === "GeometryCollection") return {
		...e,
		geometries: e.geometries.map((e) => Fi(e, t, n, r, i))
	};
	let a = ki(e), o = a.coordinates, s = [];
	Ai(e, (e, a) => {
		let [o, c] = r(e[0], e[1]), [l, u] = i(o + t, c + n);
		s.push([a, [
			l,
			u,
			...e.slice(2)
		]]);
	});
	let c = o;
	for (let [e, t] of s) c = Mi(c, e, t);
	return {
		...a,
		coordinates: c
	};
}
function Ii(e, t) {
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
var Li = (e, t, n) => {
	let r = n[0] - t[0], i = n[1] - t[1], a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((e.x - t[0]) * r + (e.y - t[1]) * i) / a)) : 0;
	return Math.hypot(e.x - (t[0] + o * r), e.y - (t[1] + o * i));
}, Ri = (e, t) => {
	let n = !1;
	for (let r of t) for (let t = 0, i = r.length - 1; t < r.length; i = t++) {
		let [a, o] = r[t], [s, c] = r[i];
		o > e.y != c > e.y && e.x < (s - a) * (e.y - o) / (c - o) + a && (n = !n);
	}
	return n;
}, zi = (e) => {
	let t = 0;
	for (let n = 0, r = e.length - 1; n < e.length; r = n++) t += (e[r][0] + e[n][0]) * (e[r][1] - e[n][1]);
	return Math.abs(t / 2);
};
function Bi(e, t, n, r = !1) {
	let i = (r ? 20 : 12) / (n || 1), a = null;
	for (let r of e.markers) {
		let e = Math.hypot(r.x - t.x, r.y - t.y);
		e <= (r.icon ? Math.max(i, (mn(o(r.style, r.iconLevel)) + 3) / (n || 1)) : i) && (!a || e < a.d) && (a = {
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
function Vi(e, t, n, r = !1) {
	let i = n || 1, a = (r ? 20 : 12) / i, s = (r ? 14 : 8) / i, c = e.markers.flatMap((e) => {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		return n <= (e.icon ? Math.max(a, (mn(o(e.style, e.iconLevel)) + 3) / i) : a) ? [{
			key: e.key,
			d: n
		}] : [];
	}).sort((e, t) => e.d - t.d).map((e) => e.key), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set();
	for (let n of e.streets) for (let e = 1; e < n.points.length; e++) {
		let r = Li(t, n.points[e - 1], n.points[e]);
		r <= s && r < (l.get(n.key) ?? Infinity) && (l.set(n.key, r), n.name.trim() && u.add(n.key));
	}
	let d = [...l].sort((e, t) => e[1] - t[1]).map(([e]) => e), f = [];
	for (let n of e.regions) {
		if (!Ri(t, n.geometry.type === "Polygon" ? n.geometry.coordinates : n.geometry.coordinates.flat())) continue;
		n.named !== !1 && u.add(n.key);
		let e = n.polygons.filter((e) => Ri(t, [e])).map(zi).filter((e) => e > 0);
		f.push({
			key: n.key,
			a: Math.min(...e.length ? e : n.polygons.map(zi).filter((e) => e > 0), Infinity)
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
var Hi = (e) => e.markers.length ? e.markers.length >= 2 ? e.markers : null : e.first.length >= 2 ? e.first : null, Ui = (e, t, n, r = !1) => Vi(e, t, n, r).order[0] ?? null;
function Wi(e, t, n, r = !1) {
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
function Gi(e) {
	if (e.type === "GeometryCollection" || e.type === "Point" || e.type === "MultiPoint") return [];
	let t = [], n = (r, i) => {
		Array.isArray(r) && (r.length && Di(r[0]) ? t.push({
			path: i,
			pos: r,
			ring: Oi(e)
		}) : r.forEach((e, t) => n(e, [...i, t])));
	};
	return n(e.coordinates, []), t;
}
function Ki(e, t) {
	let n = [];
	for (let r of Gi(e)) for (let e = 0; e + 1 < r.pos.length; e++) {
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
function qi(e, t, n, r = !1) {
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
function Ji(e, t, n) {
	if (e.type === "GeometryCollection" || !t.length) return {
		geometry: e,
		ref: t
	};
	let r = ki(e), i = Ni(r.coordinates, t.slice(0, -1)), a = t[t.length - 1] + 1;
	return i.splice(a, 0, [...n]), {
		geometry: r,
		ref: [...t.slice(0, -1), a]
	};
}
function Yi(e, t) {
	if (e.type === "GeometryCollection") return { refused: "这个形状比较复杂，只能整体移动" };
	if (e.type === "Point") return { refused: "点没有顶点可删，要删整个点请用「删除」" };
	let n = ki(e);
	if (e.type === "MultiPoint") {
		let e = n.coordinates;
		return e.length < 2 ? { refused: "多点至少要留 1 个，要删整个请用「删除」" } : (e.splice(t[0], 1), { geometry: n });
	}
	let r = Ni(n.coordinates, t.slice(0, -1)), i = t[t.length - 1];
	if (Oi(e)) {
		if (r.length <= 4) return { refused: "面至少要 3 个点，不能再删了" };
		r.splice(i, 1), i === 0 && (r[r.length - 1] = [...r[0]]);
	} else {
		if (r.length <= 2) return { refused: "线至少要 2 个点，不能再删了" };
		r.splice(i, 1);
	}
	return { geometry: n };
}
// src/core/map/vendor/atlas-lighting/app/vision/wallList.ts
var Xi = /* @__PURE__ */ new WeakMap();
function Zi(e) {
	let t = Xi.get(e);
	return t || (t = Object.values(e).flatMap((e) => Je(e) ?? []), Xi.set(e, t)), t;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallEnds.ts
var Qi = 10;
function $i(e, t, n, { skip: r, avoid: i = [], also: a = [] } = {}) {
	let o = Zi(t).flatMap((e) => r?.has(e.id) ? [] : [e.p1, e.p2]), s = null, c = Qi / n;
	for (let t of [...o, ...a]) {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		n <= c && !i.some((e) => ta(e, t)) && (c = n, s = t);
	}
	return s ? {
		x: s.x,
		y: s.y
	} : null;
}
function ea(e, t) {
	return Zi(t).flatMap((t) => [...ta(t.p1, e) ? [{
		wallId: t.id,
		end: "p1"
	}] : [], ...ta(t.p2, e) ? [{
		wallId: t.id,
		end: "p2"
	}] : []]);
}
function ta(e, t) {
	return Math.abs(e.x - t.x) < 2 && Math.abs(e.y - t.y) < 2;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallJoints.ts
var na = Math.sin(Math.PI / 180);
function ra(e) {
	let { id: t, kind: n, ...r } = e;
	return r;
}
function ia(e, t, n) {
	let r = ta(t.p1, n) ? t.p2 : t.p1;
	return ta(e.p2, n) ? {
		...e,
		p2: r
	} : {
		...e,
		p1: r
	};
}
function aa(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = Math.hypot(n, r) * Math.hypot(i, a);
	return o > 0 && Math.abs(n * a - r * i) / o < na;
}
function oa(e, t) {
	let n = e[t];
	if (!n || n.type !== "door" && n.type !== "secret-door") return null;
	let { closed: r, locked: i, ...a } = ra(n), o = {
		...a,
		type: "solid"
	}, s = [t];
	for (let r of [n.p1, n.p2]) {
		let n = ea(r, e).filter((e) => e.wallId !== t), i = n.length === 1 ? e[n[0].wallId] : void 0;
		i && i.type === "solid" && aa(i, o) && (o = ia(ra(i), o, r), s.push(i.id));
	}
	return {
		remove: s,
		add: [o]
	};
}
// src/core/map/wall-edits.ts
var sa = () => ({
	create: [],
	update: [],
	remove: []
}), ca = [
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
], la = {
	door: 0,
	ds: 0,
	move: 20,
	sight: 20,
	light: 20,
	sound: 20,
	dir: 0
};
function ua(e, t) {
	return e === "door" ? {
		...la,
		door: 1
	} : e === "secret" ? {
		...la,
		door: 2
	} : e === "window" ? {
		...la,
		sight: 30,
		light: 30,
		threshold: {
			light: 2 * t,
			sight: 2 * t,
			attenuation: !0
		}
	} : e === "terrain" ? {
		...la,
		sight: 10,
		light: 10,
		sound: 10
	} : e === "oneway" ? {
		...la,
		dir: 1
	} : e === "ethereal" ? {
		...la,
		move: 0,
		sound: 0
	} : { ...la };
}
var da = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), fa = (e, t) => [
	e.x,
	e.y,
	t.x,
	t.y
];
function pa(e, t, n, r, i) {
	let a = e.map(da);
	return a.slice(1).flatMap((e, o) => {
		let s = a[o];
		return s.x === e.x && s.y === e.y ? [] : [{
			_id: r(),
			c: fa(s, e),
			...ua(t, n),
			...i ? { levels: [i] } : {}
		}];
	});
}
function ma(e, t) {
	return e.map((e) => {
		let n = e.c[2] - e.c[0], r = e.c[3] - e.c[1], i = t === "left" ? {
			x: r,
			y: -n
		} : {
			x: -r,
			y: n
		}, a = ee({
			...e,
			dir: 1
		});
		return {
			...e,
			dir: a && a.x * i.x + a.y * i.y > 0 ? 1 : 2
		};
	});
}
var ha = (e, t) => m(e, t), ga = (e, t = "solid") => {
	let n = nt(e);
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
}, _a = (e, t = () => "solid") => Object.fromEntries(e.flatMap((e) => {
	let n = ga(e, t(e));
	return n ? [[e._id, n]] : [];
})), va = (e, t, n, r = []) => $i(t, _a(e), n, { also: r });
function ya(e, t, n) {
	let r = null, i = n;
	for (let n of e) {
		let e = ga(n);
		if (!e) continue;
		let a = Math.max(0, Math.min(1, _(e, t) ?? 0)), o = {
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
var ba = (t, n) => {
	let r = e(t).levels, i = e(n).levels;
	return !r.length || !i.length || r.some((e) => i.includes(e));
};
function xa(t) {
	let { _id: n, c: r, door: i, ds: a, animation: o, doorSound: s, ...c } = t, { door: l, ds: u, levels: d, ...f } = e(t), p = (e) => Array.isArray(e) ? e.map(p) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, p(e[t])])) : e;
	return JSON.stringify(p({
		...c,
		...f,
		levels: [...d].sort()
	}));
}
var Sa = (e) => ({
	x: e.c[2] - e.c[0],
	y: e.c[3] - e.c[1]
}), Ca = (e, t) => {
	let n = Sa(e), r = Sa(t), i = Math.hypot(n.x, n.y) * Math.hypot(r.x, r.y);
	return i > 0 && Math.abs(n.x * r.y - n.y * r.x) / i < Math.sin(Math.PI / 180);
};
function wa(t, n, r) {
	let i = t.find((e) => e._id === n), a = sa();
	if (!i || !ga(i)) return {
		...a,
		remove: i ? [n] : []
	};
	let o = t.filter((e) => e._id === n || ba(e, i)), s = _a(o), c = s[n], l = [c.p1, c.p2].flatMap((e) => {
		let t = ea(e, s).filter((e) => e.wallId !== n).map((e) => o.find((t) => t._id === e.wallId)).filter((e) => Ca(e, i));
		return t.length ? [t] : [];
	});
	if (!l.length) return {
		...a,
		remove: [n]
	};
	let u = (t) => !e(t).door && !r.has(t._id) && xa(t) === xa(i) && (!e(i).dir || Sa(t).x * Sa(i).x + Sa(t).y * Sa(i).y > 0), { animation: d, doorSound: f, ...p } = i, m = {
		...p,
		door: 0,
		ds: 0
	};
	if (r.has(n) || !l.every((e) => e.length === 1 && u(e[0]))) return {
		...a,
		update: [m]
	};
	let h = new Set(l.map((e) => e[0]._id)), g = oa(_a(o, (e) => h.has(e._id) ? "solid" : "door"), n), _ = o.find((e) => e._id === g.remove.find((e) => e !== n)), v = g.add[0];
	return {
		create: [],
		update: [{
			..._,
			c: fa(v.p1, v.p2)
		}],
		remove: g.remove.filter((e) => e !== _._id)
	};
}
function Ta(e, t, n) {
	let r = da(n), i = sa();
	for (let { wallId: n, end: a } of ea(t, _a(e))) {
		let t = e.find((e) => e._id === n), o = [...t.c];
		if (o.splice(a === "p1" ? 0 : 2, 2, r.x, r.y), ta({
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
var Ea = (t) => ({
	...t,
	dir: e(t).dir === 1 ? 2 : 1
}), Da = (e) => Math.hypot(e.c[2] - e.c[0], e.c[3] - e.c[1]);
function Oa(e, t, n) {
	let r = ga(e);
	if (!r) return null;
	let i = r.p2.x - r.p1.x, a = r.p2.y - r.p1.y, o = (e) => da({
		x: r.p1.x + e * i,
		y: r.p1.y + e * a
	}), s = Math.max(0, Math.min(1, _(r, t) ?? 0));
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
function ka(e, t, n) {
	let r = Oa(e, t, null);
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
function Aa(t, n, r) {
	let i = ea(n, _a(t));
	if (i.length !== 2) return { error: "junction" };
	let [a, o] = i.map((e) => t.find((t) => t._id === e.wallId));
	if (r.has(a._id) && r.has(o._id)) return { error: "noted" };
	let s = r.has(a._id) ? a : r.has(o._id) ? o : Da(a) >= Da(o) ? a : o, c = s === a ? o : a, l = (e) => i.find((t) => t.wallId === e._id).end, u = (e) => l(e) === "p1" ? [e.c[2], e.c[3]] : [e.c[0], e.c[1]], d = l(s) === "p1" ? [...u(c), ...u(s)] : [...u(s), ...u(c)], f = (t, n) => {
		let r = e(t).dir;
		return !r || n ? r : 3 - r;
	}, p = xa(a) === xa(o) && e(a).door === e(o).door && e(a).ds === e(o).ds, m = (e, t) => ({
		...e,
		dir: f(e, t)
	}), h = m(s, !0), g = m(c, l(c) !== l(s));
	return (xa(h) !== xa(g) || e(h).door !== e(g).door || e(h).ds !== e(g).ds) && (!p || e(a).dir) || d[0] === d[2] && d[1] === d[3] ? { error: "differs" } : {
		create: [],
		update: [{
			...s,
			c: d
		}],
		remove: [c._id]
	};
}
function ja(t, n, r) {
	let i = t.find((e) => e._id === n), a = sa();
	if (!i || !ga(i)) return {
		...a,
		remove: i ? [n] : []
	};
	let o = t.filter((e) => e._id === n || ba(e, i)), s = _a(o), c = s[n], l = [c.p1, c.p2].map((e) => ea(e, s).filter((e) => e.wallId !== n).map((e) => o.find((t) => t._id === e.wallId)));
	if (!l[0].length && !l[1].length) return {
		...a,
		remove: [n]
	};
	let [u, d] = l.map((e) => e.length === 1 && Ca(e[0], i) ? e[0] : null), { threshold: f, ...p } = i, m = {
		...p,
		...ua("wall", 0)
	};
	if (r.has(n) || !u || !d || e(u).door || e(d).door || xa(u) !== xa(d) || r.has(u._id) && r.has(d._id)) return {
		...a,
		update: [m]
	};
	let h = r.has(u._id) ? u : r.has(d._id) ? d : Da(u) >= Da(d) ? u : d, g = h === u ? d : u, _ = (e, t) => Math.hypot(e.c[0] - t.x, e.c[1] - t.y) > Math.hypot(e.c[2] - t.x, e.c[3] - t.y) ? [e.c[0], e.c[1]] : [e.c[2], e.c[3]], v = h === u ? c.p1 : c.p2, y = h === u ? c.p2 : c.p1, b = _(h, v), x = _(g, y), S = b[0] === h.c[0] && b[1] === h.c[1];
	return {
		create: [],
		update: [{
			...h,
			c: S ? [...b, ...x] : [...x, ...b]
		}],
		remove: [n, g._id]
	};
}
function Ma(t) {
	let n = e(t), r = (e) => [
		e.door,
		e.move,
		e.sight,
		e.light,
		e.sound,
		+!!e.dir
	].join();
	return ca.find((t) => r(e(ua(t.id, 0))) === r(n))?.id ?? null;
}
function Na(e, t) {
	let n = e.find((e) => e._id === t), r = _a(e);
	if (!n || !r[t]) return n ? [t] : [];
	let i = (e) => `${de(e)}|${qt(e)}`, a = [t], o = new Set(a);
	for (let s of [r[t].p1, r[t].p2]) {
		let c = t, l = s;
		for (;;) {
			let t = ea(l, r);
			if (t.length !== 2) break;
			let s = t.find((e) => e.wallId !== c), u = s && e.find((e) => e._id === s.wallId);
			if (!u || o.has(u._id) || i(u) !== i(n)) break;
			o.add(u._id), a.push(u._id), c = u._id, l = s.end === "p1" ? r[u._id].p2 : r[u._id].p1;
		}
	}
	return a;
}
// src/core/map/wall-door.ts
var Pa = {
	junction: "这里有岔口，门要避开它",
	opening: "这里已经有门窗，用【选择】改",
	noted: "这段墙挂着笔记，先解除或换个地方",
	differs: "这几段墙的设置不一样",
	apart: "两头要在同一串墙上",
	unclear: "这样放会和墙叠在一起，沿着墙拖，或换个地方"
}, Fa = (e, t) => Math.hypot(t.x - e.x, t.y - e.y), Ia = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
}), La = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), Ra = (e) => Object.fromEntries(e.flatMap((e) => {
	let t = nt(e);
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
})), za = (e, t, n) => {
	let r = t.x - e.x, i = t.y - e.y, a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((n.x - e.x) * r + (n.y - e.y) * i) / a)) : 0;
	return {
		t: o,
		d: Math.hypot(n.x - e.x - o * r, n.y - e.y - o * i)
	};
};
function Ba(e, t, n) {
	let r = new Map(e.map((e) => [e._id, e])), i = t[n], a = /* @__PURE__ */ new Set([n]), o = !1, s = (e, n) => {
		let i = [];
		for (;;) {
			let s = ea(e, t);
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
			let t = Fa(e.from, e.to), n = {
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
var Va = (e, t) => {
	let n = e.closed ? (t % e.total + e.total) % e.total : Math.max(0, Math.min(e.total, t)), r = e.links.find((e) => n <= e.s + e.len) ?? e.links.at(-1);
	return {
		p: Ia(r.from, r.to, r.len ? (n - r.s) / r.len : 0),
		link: r
	};
};
function Ha(e, t) {
	let n = {
		s: 0,
		d: Infinity
	};
	for (let r of e.links) {
		let e = za(r.from, r.to, t);
		e.d < n.d && (n = {
			s: r.s + e.t * r.len,
			d: e.d
		});
	}
	return n;
}
var Ua = (e, t, n, r) => e.flatMap((e) => {
	let i = t[e._id], a = i ? za(i.p1, i.p2, n).d : Infinity;
	return a <= r ? [{
		w: e,
		d: a
	}] : [];
}).sort((e, t) => e.d - t.d).map((e) => e.w);
function Wa(t, n, r, i, a, o) {
	let s = (r - n) / 10, c = t.closed ? [
		-t.total,
		0,
		t.total
	].flatMap((e) => t.links.map((t) => ({
		...t,
		s: t.s + e
	}))) : t.links, l = 1e-6, u = c.filter((e) => e.s + e.len > n + l && e.s < r - l);
	if (!u.length) return {
		error: "unclear",
		ghost: {
			from: Va(t, n).p,
			to: Va(t, r).p
		}
	};
	if (!o) {
		let e = u[0], t = u.at(-1);
		n - e.s < s && (n = e.s), t.s + t.len - r < s && (r = t.s + t.len);
	}
	u = c.filter((e) => e.s + e.len > n + l && e.s < r - l);
	let d = La(Va(t, n).p), f = La(Va(t, r).p), p = {
		from: d,
		to: f
	}, m = (e) => ({
		error: e,
		ghost: p
	});
	if (u.some((t) => e(t.w).door || de(t.w) === "window")) return m(a.limited && u.some((t) => e(t.w).door === 2) ? "differs" : "opening");
	let h = (t) => {
		let n = t.w.c, r = Math.hypot(n[0] - t.from.x, n[1] - t.from.y) < 1, i = e(t.w).dir;
		return {
			...t.w,
			dir: !i || r ? i : 3 - i
		};
	};
	if (new Set(u.map((e) => xa(h(e)))).size > 1) return m("differs");
	if (d.x === f.x && d.y === f.y) return m("unclear");
	let g = (e) => n <= e.s + .5 && r >= e.s + e.len - .5, _ = u.length === 1 && g(u[0]);
	if (!_ && u.some((e) => g(e) && a.noted.has(e.w._id))) return m("noted");
	let v = {
		create: [],
		update: [],
		remove: []
	}, y = u.reduce((e, t) => Math.abs(t.s + t.len / 2 - (n + r) / 2) < Math.abs(e.s + e.len / 2 - (n + r) / 2) ? t : e), b = (e, t, n) => Math.hypot(e.w.c[0] - e.from.x, e.w.c[1] - e.from.y) < 1 ? [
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
	for (let e of u) {
		let t = [n - e.s > .5 ? [e.from, d] : null, e.s + e.len - r > .5 ? [f, e.to] : null].filter((e) => !!e).filter(([e, t]) => e.x !== t.x || e.y !== t.y).sort((e, t) => Fa(t[0], t[1]) - Fa(e[0], e[1]));
		t.length ? t.forEach(([t, n], r) => {
			let i = {
				...structuredClone(e.w),
				c: b(e, t, n)
			};
			r === 0 ? v.update.push(i) : v.create.push({
				...i,
				_id: a.newId()
			});
		}) : _ || v.remove.push(e.w._id);
	}
	let x = ua(i, a.distance), S = i === "window" ? {
		sight: x.sight,
		light: x.light,
		threshold: x.threshold
	} : {
		door: x.door,
		ds: 0
	}, C = {
		...structuredClone(y.w),
		...S,
		c: b(y, d, f),
		_id: _ ? y.w._id : a.newId()
	};
	return (_ ? v.update : v.create).push(C), {
		edit: v,
		door: {
			from: d,
			to: f
		},
		path: [
			d,
			...u.slice(1).map((e) => La(e.from)),
			f
		]
	};
}
function Ga(e, t, n, r) {
	let i = Ra(e);
	if ("run" in t) {
		let a = t.run.filter((e) => i[e]);
		if (!a.length) return null;
		let o = Ba(e, i, a[0]), s = new Set(a), c = o.links.flatMap((e, t) => s.has(e.w._id) ? [t] : []), l = o.links[c[0]], u = o.links[c.at(-1)], d = {
			from: La(l.from),
			to: La(u.to)
		}, f = c.filter((e, t) => t > 0 && e !== c[t - 1] + 1).length, p = o.closed && f === 1 && c[0] === 0 && c.at(-1) === o.links.length - 1;
		if (c.length !== s.size || f && !p) return {
			error: "apart",
			ghost: d
		};
		if (!p) return Wa(o, l.s, u.s + u.len, n, r, !0);
		let m = c.findIndex((e, t) => t > 0 && e !== c[t - 1] + 1), h = o.links[c[m]], g = o.links[c[m - 1]];
		return Wa(o, h.s - o.total, g.s + g.len, n, r, !0);
	}
	if ("at" in t) {
		let a = Ua(e, i, t.at, r.tolerance)[0];
		if (!a) return null;
		let o = Ba(e, i, a._id), s = Ha(o, t.at).s, c = r.width, l = s - c / 2, u = s + c / 2;
		if (r.grid) {
			let e = (e) => {
				let { p: t, link: n } = Va(o, e), i = Oa(n.w, t, r.grid);
				return i ? n.s + Fa(n.from, i) : e;
			}, t = e(l), n = e(u), i = (e, t) => Fa(Va(o, e).p, Va(o, t).p);
			n - t > 1 && i(t, n) >= Math.min(c, i(l, u) * 1.2) * .75 && ([l, u] = [t, n]);
		}
		if (o.total <= u - l) return Wa(o, 0, o.total, n, r, !0);
		if (!o.closed) {
			let e = u - l, t = e / 10;
			if (l < -t && o.head || u > o.total + t && o.tail) return {
				error: "junction",
				ghost: {
					from: La(Va(o, l).p),
					to: La(Va(o, u).p)
				}
			};
			l < 0 && ([l, u] = [0, e]), u > o.total && ([l, u] = [o.total - e, o.total]);
		}
		for (let e = 0; e < 12 && Fa(Va(o, l).p, Va(o, u).p) < c * .6; e++) {
			let e = l - c * .05, t = u + c * .05;
			if (o.closed ? t - e >= o.total / 2 : e < 0 || t > o.total) break;
			l = e, u = t;
		}
		return Wa(o, l, u, n, r, !1);
	}
	return Ka(e, i, t.from, t.to, n, r);
}
function Ka(e, t, n, r, i, a) {
	let o = Fa(n, r), s = {
		from: La(n),
		to: La(r)
	};
	if (o < 1) return {
		error: "unclear",
		ghost: s
	};
	let c = (n) => Ua(e, t, n, a.tolerance).length > 0, l = a.tolerance * 1.5 / o, u = !1;
	for (let e = l; e <= 1 - l && !u; e += Math.max(l / 4, .001)) u = c(Ia(n, r, e));
	let d = Ua(e, t, n, a.tolerance), f = Ua(e, t, r, a.tolerance), p = Object.values(t).flatMap((e) => [e.p1, e.p2]), m = (e) => p.find((t) => Fa(t, e) <= a.tolerance) ?? null;
	for (let s of d) {
		let c = Ba(e, t, s._id), l = Ha(c, n), d = Ha(c, r);
		if (l.d > a.tolerance || d.d > a.tolerance) continue;
		let [f, p] = l.s <= d.s ? [l.s, d.s] : [d.s, l.s];
		if (c.closed && p - f > c.total / 2 && ([f, p] = [p - c.total, f]), !u && (p - f > o * 2 || m(n) && m(r) && ea(m(n), t).length === 1 && ea(m(r), t).length === 1) || p - f < 1) continue;
		let h = (e) => {
			let { link: t } = Va(c, e), n = ((e - t.s) % c.total + c.total) % c.total;
			return n < a.tolerance ? e - n : t.len - n < a.tolerance ? e + t.len - n : e;
		};
		return Wa(c, h(f), h(p), i, a, !1);
	}
	if (u) return {
		error: d.length && f.length ? "apart" : "unclear",
		ghost: s
	};
	let h = (e, t) => t.length > 0 && !m(e);
	if (!d.some((n) => Ha(Ba(e, t, n._id), r).d <= a.tolerance) && h(n, d) && h(r, f)) return {
		error: "apart",
		ghost: s
	};
	let g = m(n) ?? n, _ = m(r) ?? r, v = pa([g, _], i, a.distance, a.newId);
	return v.length ? {
		edit: {
			create: v,
			update: [],
			remove: []
		},
		door: {
			from: La(g),
			to: La(_)
		}
	} : {
		error: "unclear",
		ghost: s
	};
}
function qa(t, n, r, i, a) {
	let o = t.find((e) => e._id === n);
	if (!o) return null;
	let [s, c, l, u] = o.c, d = Ra(t), f = [{
		x: s,
		y: c
	}, {
		x: l,
		y: u
	}].flatMap((e) => ea(e, d).filter((e) => e.wallId !== n).map((e) => t.find((t) => t._id === e.wallId))).find((t) => !e(t).door && de(t) !== "window");
	if (!f) return null;
	let p = e(o).door === 2 ? "secret" : e(o).door === 1 ? "door" : "window", m = "\0door", h = {
		...structuredClone(f),
		_id: m,
		c: [...o.c]
	}, g = t.map((e) => e._id === n ? h : e), _ = Ra(g);
	if (!Ua(g, _, i, a.tolerance).length) return null;
	let v = Ba(g, _, m), y = v.links.find((e) => e.w._id === m), b = Fa(y.from, r) <= Fa(y.to, r), x = b ? y.s : y.s + y.len, S = b ? v.links.filter((e) => e.s >= y.s - 1e-6) : v.links.filter((e) => e.s <= y.s + 1e-6), C = v.closed ? v.links.filter((e) => !S.includes(e)).map((e) => ({
		...e,
		s: e.s + (b ? v.total : -v.total)
	})) : [], w = Ha({
		...v,
		links: [...S, ...C]
	}, i);
	if (w.d > a.tolerance) return null;
	let T = Math.min(x, w.s), E = Math.max(x, w.s);
	if (E - T > Math.max(y.len, Fa(r, i)) * 2) return {
		error: "unclear",
		ghost: {
			from: La(r),
			to: La(i)
		}
	};
	let D = Wa(v, T, E, p, a, !0);
	if ("error" in D) return D;
	let O = (e, t) => e.c[0] === t.x && e.c[1] === t.y || e.c[2] === t.x && e.c[3] === t.y, k = [...D.edit.create, ...D.edit.update], ee = k.find((t) => O(t, D.door.from) && O(t, D.door.to) && !!(e(t).door || de(t) === "window")), te = {
		...structuredClone(o),
		c: ee.c
	}, ne = new Set(t.map((e) => e._id)), A = new Set(D.edit.remove), re = k.filter((e) => e !== ee).map((e) => e._id === m ? {
		...e,
		_id: a.newId()
	} : e), j = re.find((e) => !ne.has(e._id) && xa(e) === xa(f));
	if (j) {
		let r = [...t.filter((e) => e._id !== n && !A.has(e._id) && !re.some((t) => t._id === e._id)), ...re], i = (e, t) => r.filter((n) => O(n, {
			x: e,
			y: t
		})).length > 2, o = r.find((t) => t !== j && !e(t).door && de(t) !== "window" && !a.noted.has(t._id) && xa(t) === xa(j) && Ca(t, j) && [0, 2].some((e) => O(j, {
			x: t.c[e],
			y: t.c[e + 1]
		}) && !i(t.c[e], t.c[e + 1])));
		if (o) {
			let e = [0, 2].find((e) => O(j, {
				x: o.c[e],
				y: o.c[e + 1]
			})), t = j.c[0] === o.c[e] && j.c[1] === o.c[e + 1] ? [j.c[2], j.c[3]] : [j.c[0], j.c[1]], n = {
				...o,
				c: e === 0 ? [
					...t,
					o.c[2],
					o.c[3]
				] : [
					o.c[0],
					o.c[1],
					...t
				]
			};
			re = [...re.filter((e) => e !== j && e._id !== o._id), n];
		}
	}
	return {
		door: D.door,
		path: D.path,
		edit: {
			update: [te, ...re.filter((e) => ne.has(e._id))],
			create: re.filter((e) => !ne.has(e._id)),
			remove: D.edit.remove.filter((e) => e !== m && e !== n)
		}
	};
}
// src/core/map/move-cost.ts
var Ja = "difficultTerrain", Ya = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Xa(e) {
	if (!Ya(e) || !Array.isArray(e.behaviors)) return null;
	let t = {};
	for (let n of e.behaviors) if (Ya(n) && n.type === "modifyMovementCost" && n.disabled !== !0 && Ya(n.system) && Ya(n.system.difficulties)) for (let [e, r] of Object.entries(n.system.difficulties)) typeof r == "number" && Number.isFinite(r) && (t[e] = Math.max(t[e] ?? 0, r));
	return Object.values(t).some((e) => e !== 1) ? t : null;
}
function Za(e, t, n) {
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
function Qa(e, t, n, r) {
	let i = null;
	for (let a of e) {
		let e = a.by ? a.by[n] : r ? void 0 : 2;
		e !== void 0 && Za(a.polygons, t.x, t.y) && (i = i === null ? e : Math.max(i, e));
	}
	return i ?? 1;
}
// src/core/map/vendor/atlas-lighting/app/online/movement/wallCollision.ts
var $a = 1e-6;
function eo(e, t) {
	let n = new Float64Array(e.length * 4);
	return e.forEach((e, t) => n.set(e, t * 4)), {
		lines: n,
		gap: t
	};
}
function to(e, t, n, r, i, a, o) {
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
function no(e, t, n, r, i, a, o, s, c) {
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
		_(to(e, t, n, r, o, s, c));
	}
	return _(to(e, t, n, r, i, a, c)), g;
}
function ro({ lines: e }, t, n, r) {
	let i = n.x - t.x, a = n.y - t.y;
	if (!(Math.hypot(i, a) > $a)) return null;
	let o = Math.min(t.x, n.x) - r, s = Math.max(t.x, n.x) + r, c = Math.min(t.y, n.y) - r, l = Math.max(t.y, n.y) + r, u = null;
	for (let n = 0; n < e.length; n += 4) {
		let d = e[n], f = e[n + 1], p = e[n + 2], m = e[n + 3];
		if (Math.max(d, p) < o || Math.min(d, p) > s || Math.max(f, m) < c || Math.min(f, m) > l) continue;
		let h = no(t.x, t.y, i, a, d, f, p, m, r);
		h !== null && (u === null || h.t < u.t) && (u = h);
	}
	return u;
}
function io(e, t, n) {
	return ro(e, t, n, e.gap) === null;
}
// src/core/map/wall-collision.ts
function ao(t, n, r) {
	return t.flatMap((t) => {
		let i = Ft(t, r), a = nt(i);
		if (!a || !ke(i, n) || !R(i)) return [];
		let o = e(i), s = $e(i);
		return [{
			id: String(t._id),
			seg: a,
			side: ee(i),
			door: o.door,
			ds: o.ds,
			...s ? {
				band: s,
				plain: !o.door && !o.dir && de(i) === "wall"
			} : {}
		}];
	});
}
function oo(e, [t, n, r, i]) {
	let a = r - t, o = i - n, s = a * a + o * o, c = s ? Math.max(0, Math.min(1, ((e.x - t) * a + (e.y - n) * o) / s)) : 0;
	return Math.hypot(e.x - t - a * c, e.y - n - o * c);
}
var so = 1, co = 2;
function lo(e, t) {
	if (!e.some((e) => e.band)) return {
		hard: e,
		vaults: uo
	};
	let n = fo.get(e);
	n || fo.set(e, n = /* @__PURE__ */ new Map());
	let r = `${t.elevation}|${t.height}|${t.vault?.max}`, i = n.get(r);
	if (!i) {
		let a = [], o = [];
		for (let n of e) {
			let e = ut(n.band, n.plain === !0, t);
			e === "block" ? a.push(n) : e === "vault" && o.push(n);
		}
		n.set(r, i = {
			hard: a,
			vaults: o
		});
	}
	return i;
}
var uo = [], fo = /* @__PURE__ */ new WeakMap();
function po(e, t, n) {
	let r = n.x - t.x, i = n.y - t.y, a = [];
	for (let { seg: [n, o, s, c] } of e) {
		let e = s - n, l = c - o, u = r * l - i * e;
		if (Math.abs(u) < 1e-9) continue;
		let d = ((n - t.x) * l - (o - t.y) * e) / u, f = ((n - t.x) * i - (o - t.y) * r) / u;
		d > 1e-9 && d <= 1 + 1e-9 && f >= -1e-9 && f <= 1 + 1e-9 && !a.some((e) => Math.abs(e - d) < 1e-6) && a.push(d);
	}
	return a.length;
}
function mo(e, t) {
	let n = e.filter((e) => e.door !== 0);
	if (!n.length || t.length < 2) return [];
	let r = /* @__PURE__ */ new Set(), i = [];
	for (let e = 0; e + 1 < t.length; e++) {
		let a = t[e], o = t[e + 1], s = o.x - a.x, c = o.y - a.y, l = [];
		for (let e of n) {
			if (r.has(e.id)) continue;
			let [t, n, i, o] = e.seg, u = i - t, d = o - n, f = s * d - c * u;
			if (Math.abs(f) < 1e-9) continue;
			let p = ((t - a.x) * d - (n - a.y) * u) / f, m = ((t - a.x) * c - (n - a.y) * s) / f;
			p > 1e-9 && p <= 1 + 1e-9 && m >= -1e-9 && m <= 1 + 1e-9 && l.push({
				t: p,
				door: e
			});
		}
		l.sort((e, t) => e.t - t.t);
		for (let e of l) r.has(e.door.id) || (r.add(e.door.id), i.push(e.door));
	}
	return i;
}
var ho = 256, go = /* @__PURE__ */ new WeakMap();
function _o(e, t, n) {
	if (e.length < 48) return e;
	let r = (e, t) => [Math.floor((Math.min(e, t) - co) / ho), Math.floor((Math.max(e, t) + co) / ho)], i = go.get(e);
	if (!i) {
		i = /* @__PURE__ */ new Map();
		for (let t of e) {
			let [e, n] = r(t.seg[0], t.seg[2]), [a, o] = r(t.seg[1], t.seg[3]);
			for (let r = e; r <= n; r++) for (let e = a; e <= o; e++) {
				let n = `${r},${e}`, a = i.get(n);
				a ? a.push(t) : i.set(n, [t]);
			}
		}
		go.set(e, i);
	}
	let [a, o] = r(t.x, n.x), [s, c] = r(t.y, n.y), l = /* @__PURE__ */ new Set();
	for (let e = a; e <= o; e++) for (let t = s; t <= c; t++) for (let n of i.get(`${e},${t}`) ?? []) l.add(n);
	return [...l];
}
function vo(e, t) {
	return e.filter((e) => (!e.side || (t.x - e.seg[0]) * e.side.x + (t.y - e.seg[1]) * e.side.y > 0) && oo(t, e.seg) >= so);
}
var yo = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
});
function bo(e, t, n) {
	let r = vo(_o(e, t, n), t), i = eo(r.map((e) => e.seg), co);
	if (!r.length || io(i, t, n)) return {
		at: n,
		by: null
	};
	let a = 0, o = 1;
	for (let e = 0; e < 32; e++) {
		let e = (a + o) / 2;
		io(i, t, yo(t, n, e)) ? a = e : o = e;
	}
	let s = yo(t, n, o);
	return {
		at: yo(t, n, a),
		by: r.find((e) => !io(eo([e.seg], co), t, s)) ?? r[0]
	};
}
var xo = (e, t, n) => io(eo(vo(_o(e, t, n), t).map((e) => e.seg), co), t, n);
function So(e, t, n, r, i = []) {
	let a = r * 3, o = _o(e, {
		x: n.x - a,
		y: n.y - a
	}, {
		x: n.x + a,
		y: n.y + a
	}), s = (e) => o.reduce((t, n) => Math.min(t, oo(e, n.seg)), Infinity), c = r * .92, l = (n) => s(n) >= c && xo(e, t, n);
	if (l(n) && !i.length) return n;
	let u = i.find(l);
	if (u) return u;
	let d = Math.hypot(t.x - n.x, t.y - n.y) || 1, f = [n], p = n;
	for (let e = 0; e < 8; e++) {
		let e = null, r = c;
		for (let t of o) {
			let n = oo(p, t.seg);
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
		r > g + .5 && xo(e, t, n) && (h = n, g = r);
	}
	return h;
}
// src/core/map/vendor/atlas-lighting/app/grid/hexGeometry.ts
var Co = Math.sqrt(3);
function wo(e) {
	return e === "hex-horizontal" || e === "hex-vertical";
}
function To(e) {
	return e === "hex-horizontal" ? "flat" : "pointy";
}
function Eo(e, t, n, r) {
	return {
		orientation: To(e),
		size: t,
		originX: n,
		originY: r
	};
}
function Do(e) {
	return e / Co;
}
function Oo(e) {
	let t = 2 * Do(e.size);
	return e.orientation === "pointy" ? {
		width: e.size,
		height: t
	} : {
		width: t,
		height: e.size
	};
}
function ko(e) {
	let { width: t, height: n } = Oo(e);
	return {
		x: e.originX + t / 2,
		y: e.originY + n / 2
	};
}
function Ao(e, t) {
	let n = Do(e.size), r = ko(e), i = t.x - r.x, a = t.y - r.y;
	return e.orientation === "pointy" ? {
		q: (Co / 3 * i - a / 3) / n,
		r: 2 / 3 * a / n
	} : {
		q: 2 / 3 * i / n,
		r: (-i / 3 + Co / 3 * a) / n
	};
}
function jo(e) {
	let t = -e.q - e.r, n = Math.round(e.q), r = Math.round(e.r), i = Math.round(t), a = Math.abs(n - e.q), o = Math.abs(r - e.r), s = Math.abs(i - t);
	return a > o && a > s ? n = -r - i : o > s && (r = -n - i), {
		q: n + 0,
		r: r + 0
	};
}
function Mo(e, t) {
	return jo(Ao(e, t));
}
function No(e, t) {
	let n = e.q - t.q, r = e.r - t.r;
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
// src/core/map/vendor/atlas-lighting/app/grid/gridDistance.ts
var Po = 1e-6;
function Fo(e, t, n) {
	let r = Math.abs(t - e) / n, i = Math.round(r);
	return Math.abs(r - i) < Po ? i : r;
}
function Io(e, t, n) {
	if (wo(e.type)) {
		let n = Eo(e.type, e.size, e.offsetX ?? 0, e.offsetY ?? 0), r = t.map((e) => Mo(n, e)), i = 0;
		for (let e = 1; e < r.length; e++) i += No(r[e - 1], r[e]);
		return i;
	}
	let r = 0, i = 0, a = 0;
	for (let n = 1; n < t.length; n++) {
		let o = Fo(t[n - 1].x, t[n].x, e.size), s = Fo(t[n - 1].y, t[n].y, e.size);
		r += Math.abs(o - s), i += Math.min(o, s), a += Math.hypot(o, s);
	}
	switch (n) {
		case "euclidean": return a;
		case "alternating": return r + i + Math.floor(i / 2);
		case "equidistant": return r + i;
	}
}
// src/core/map/path-cost.ts
var Lo = {
	type: "square",
	size: 1
};
function Ro(e, t, n, r, i = 0) {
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
function zo(e, t, n, r, i = !1, a = [], o) {
	let s = 0, c = 0, l = 0, u = 0, d = Nt(e), f = kt(e), p = d && t[0] ? Et(e, t[0]) : null;
	for (let i = 1; i < t.length; i++) {
		let m = t[i - 1], h = t[i], g = (a[i] ?? 0) - (a[i - 1] ?? 0), _ = (e) => ({
			x: m.x + (h.x - m.x) * e,
			y: m.y + (h.y - m.y) * e
		}), v = [], y;
		if (d) {
			let t = Math.max(1, Math.ceil(Math.hypot(h.x - m.x, h.y - m.y) / (f / 4)));
			for (let n = 1; n <= t; n++) {
				let i = Et(e, _(n / t));
				p && i.i === p.i && i.j === p.j || (p = i, v.push(r(mt(e, i))));
			}
			y = [v.length, 0];
		} else {
			let t = Et(e, m), n = Et(e, h);
			y = [Math.abs(n.j - t.j), Math.abs(n.i - t.i)];
			let i = Math.max(y[0], y[1]);
			for (let e = 1; e <= i; e++) v.push(r(_(e / i)));
		}
		let b = Ro(y[0], y[1], g, n, l);
		l = b.walked, s += b.cells, v.length ? c += b.cells * (v.reduce((e, t) => e + t - 1, 0) / v.length) : b.cells && (c += b.cells * (r(h) - 1)), o && (u += o(m, h, i));
	}
	return {
		cells: s,
		cost: s + c + u + (i ? s : 0),
		extra: c,
		...u ? { vault: u } : {}
	};
}
function Bo(e, t) {
	if (Nt(e)) return rn(e, t);
	let n = kt(e);
	return Io(Lo, t.map((e) => ({
		x: e.x / n,
		y: e.y / n
	})), e.diagonals ?? "equidistant");
}
// src/core/map/vendor/routinglib/pathfinder.ts
var Vo = class {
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
}, Ho = class {
	nextNodes = new Vo();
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
function Uo(e) {
	let { from: t, to: n, grid: r, rule: i, blockers: a, multiplier: o } = e, s = !!r && Nt(r), c = r ? kt(r) : e.cell, l = s ? Et(r, n) : {
		i: 0,
		j: 0
	}, u = s ? (() => {
		let e = mt(r, l);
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
			let a = s ? mt(r, e) : {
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
			let e = Et(r, {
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
	}, b = (t) => r ? zo(r, t, i, o, !1, [], e.toll).cost : t.reduce((e, n, r) => r ? e + Math.hypot(n.x - t[r - 1].x, n.y - t[r - 1].y) / c : 0, 0), x = i === "euclidean" ? Math.SQRT2 : i === "alternating" ? 1.5 : 1.0001, S = new Ho({
		id: (e) => e.id,
		neighbors: (e, t) => (e === m ? v() : _(e)).filter((n) => !t(n.id) && g(n.at) && xo(a, e.at, n.at)),
		cost: (t, n) => (t === m ? Math.hypot(n.at.x - t.at.x, n.at.y - t.at.y) / c : !s && t.i !== n.i && t.j !== n.j ? x : 1) * y(n) + (e.toll?.(t.at, n.at) ?? 0),
		estimate: (e) => {
			let t = Math.abs(e.at.x - n.x) / c, r = Math.abs(e.at.y - n.y) / c;
			return (s || i === "euclidean" ? Math.hypot(t, r) : Math.max(t, r) + (i === "alternating" ? Math.min(t, r) * .5 : 0)) * 1.001;
		},
		isTarget: (e) => e === h,
		shortcut: (e, t, n) => xo(a, e.at, n.at) && b([e.at, n.at]) <= b([
			e.at,
			t.at,
			n.at
		]) + 1e-6
	}, m), C = g(n) && _(l).some((e) => xo(a, e.at, n)) ? void 0 : null;
	return {
		get expanded() {
			return S.expanded;
		},
		run(e) {
			for (; C === void 0;) {
				for (let e = 0; e < 32 && C === void 0; e++) {
					let e = S.step();
					e === null || S.expanded >= 8e3 ? C = null : e && (C = S.postProcessResult(e).map((e) => e === h ? n : e.at));
				}
				if (e !== void 0 && performance.now() >= e) break;
			}
			return C;
		}
	};
}
// src/core/map/party-follow.ts
function Wo(e, t) {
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
function Go(e, t, n = []) {
	let r = e.length - 1, i = r - t;
	if (i >= 0) return e.slice(0, i + 1);
	let a = n[t - r - 1];
	return r > 0 && a ? [a] : null;
}
// src/stores/map-movement.ts
var Ko = (e) => e instanceof Error ? e.message : String(e), qo = Se("map-movement", () => {
	let t = d(), n = Re(), r = pt(), a = c(), o = (e) => (t.current?.walls ?? []).find((t) => t._id === e) ?? null;
	async function u(r, i) {
		let a = o(r);
		if (!a) return !1;
		let s = e(a);
		if (!s.door || s.ds === i || s.door === 2 && t.local?.sight === "limited") return !1;
		if (t.readOnly) return n.error("这个窗口只能查看，不能开关门"), !1;
		let c = t.undoMark();
		try {
			await t.editWall(r, { ds: i });
		} catch (e) {
			return n.error(`门没改成：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		Tt({ kind: "door" });
		let l = i === 1 ? Nt.value?.actions.find((e) => e.door === r)?.go : void 0;
		if (l) {
			let e = t.undoMark(), n = await l();
			t.joinSteps(e);
			let r = t.undoMark();
			r && r !== e && n && Dt.set(r, n);
		}
		return t.undoToast(i === 2 ? "门锁上了" : i === 1 ? "门开了" : s.ds === 2 ? "门解锁了" : "门关上了", c), !0;
	}
	let p = () => {
		let e = t.current?.grid;
		return {
			size: e?.size || 100,
			distance: e?.distance || 5
		};
	}, m = () => t.local?.sight === "limited", h = (e, n) => {
		let r = rt(t.current);
		return {
			...e,
			c: [
				e.c[0] + n * r.x,
				e.c[1] + n * r.y,
				e.c[2] + n * r.x,
				e.c[3] + n * r.y
			]
		};
	}, _ = () => (t.current?.walls ?? []).filter((e) => ke(e, t.level?._id) && nt(e)).map((e) => h(e, -1));
	function v() {
		let e = /* @__PURE__ */ new Set(), n = t.current?._id, r = (t) => {
			if (Array.isArray(t)) {
				t.forEach(r);
				return;
			}
			if (!t || typeof t != "object") return;
			let i = t;
			i.kind === "embedded" && i.field === "walls" && i.scene === n ? e.add(String(i.id)) : Object.values(i).forEach(r);
		};
		return r([t.wholeMap?.noteLinks, t.wholeMap?.relLinks]), e;
	}
	function y(e) {
		let n = t.scenes.find((t) => t._id === e.scene);
		if (!n) return [];
		let r = rt(t.asWritten(n));
		return (n.walls ?? []).filter((t) => ke(t, e.level) && nt(t)).map((e) => ({
			...e,
			c: [
				e.c[0] - r.x,
				e.c[1] - r.y,
				e.c[2] - r.x,
				e.c[3] - r.y
			]
		}));
	}
	async function b(e, r, i) {
		if (t.readOnly) return n.error("这个窗口只能查看，不能改墙"), !1;
		if (!e.create.length && !e.update.length && !e.remove.length) return !1;
		let a = t.undoMark();
		try {
			await t.applyWallBatch(e, {
				canvas: !0,
				...i ? { scene: i } : {}
			});
		} catch (e) {
			return n.error(`墙没改成：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		Tt({ kind: "walls" }), r && t.undoToast(r, a);
		let o = new Set([...e.create, ...e.update].map((e) => e._id)), s = t.sceneObjects.items.filter((e) => e.collection === "walls" && o.has(e.id) && !e.checked);
		return s.length && t.setHidden(s.reduce((e, t) => re(new Set(e), t, !0), [...t.hiddenKeys])), !0;
	}
	let x = (e = [], t = [], n = []) => ({
		update: e,
		create: t,
		remove: n
	}), C = (e) => ((e ? t.scenes.find((t) => t._id === e.scene) : t.current)?.levels?.length ?? 0) > 1 ? (e ? e.level : t.level?._id) ?? void 0 : void 0, E = (e) => i(e ? t.scenes.find((t) => t._id === e.scene) : t.current, e ? e.level : t.level?._id), D = (e, t) => ({
		bottom: e.bottom + E(t),
		top: e.top + E(t)
	}), O = (e) => e ? t.scenes.find((t) => t._id === e.scene)?.grid?.distance || 5 : p().distance, k = (t, n, r = {}) => {
		let i = pa(t, n, O(r.at), P, C(r.at));
		return r.side && (i = ma(i, r.side)), r.locked && (i = i.map((t) => e(t).door ? {
			...t,
			ds: 2
		} : t)), r.height && (i = i.map((e) => ct(e, D(r.height, r.at)))), b(x([], i), null, r.at?.scene);
	};
	function te(e, n) {
		let r = t.scenes.find((t) => t._id === e.at.scene), i = r ? Ye(r) : null;
		return {
			tolerance: e.tolerance,
			width: i?.size || 100,
			distance: i?.distance || 5,
			noted: v(),
			limited: m(),
			grid: e.grid && i ? i : null,
			newId: n
		};
	}
	let ne = (e, t, n) => Ga(y(n.at), e, t, te(n, () => "preview"));
	async function A(t, n, r) {
		if (!t) return null;
		if ("error" in t) return { error: t.error };
		let i = C(n.at), { from: a, to: o } = t.door, s = (e) => e.c[0] === a.x && e.c[1] === a.y && e.c[2] === o.x && e.c[3] === o.y, c = (e) => e.c[0] === o.x && e.c[1] === o.y && e.c[2] === a.x && e.c[3] === a.y, l = [...t.edit.create, ...t.edit.update].find((e) => s(e) || c(e)), u = (r) => ({
			...r,
			...n.locked && r === l && e(r).door ? { ds: 2 } : {},
			...i && !r.levels && t.edit.create.includes(r) ? { levels: [i] } : {}
		});
		return await b({
			...t.edit,
			create: t.edit.create.map(u),
			update: t.edit.update.map(u)
		}, r ?? null, n.at.scene) ? { id: l?._id ?? "" } : { error: "failed" };
	}
	let j = (e, t, n) => A(Ga(y(n.at), e, t, te(n, P)), n), ie = (e, t, n, r) => qa(y(r.at), e, t, n, te(r, () => "preview")), ae = (e, t, n, r) => A(qa(y(r.at), e, t, n, te(r, P)), r, "改了门的宽度");
	function se(e, t) {
		let r = Ta(_(), e, t);
		return r ? b(r, "挪了拐点") : (n.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1));
	}
	function M(t) {
		let n = _().find((e) => e._id === t);
		if (!n) return Promise.resolve(!1);
		let r = Ft(n, m()), i = e(r).door, a = !i && de(r) === "window";
		return b(i ? wa(_(), t, v()) : a ? ja(_(), t, v()) : x([], [], [t]), i ? "删掉了门" : a ? "删掉了窗" : "删掉了一段墙");
	}
	let le = (e) => {
		let t = new Set(e);
		return _().filter((e) => t.has(e._id));
	}, ue = (e, t, n) => b(x(le(e).flatMap((e) => {
		let n = {
			...e,
			...t(e)
		};
		return JSON.stringify(n) === JSON.stringify(e) ? [] : [n];
	})), e.length > 1 ? `${n}（${e.length} 段）` : n);
	function me(e, t) {
		let r = (e) => ue(e, () => ua(t, p().distance), "换了墙的种类");
		if (e.length < 2 || t !== "door" && t !== "secret" && t !== "window") return r(e);
		let i = he(le(e));
		if (i.every((e) => e.length === 1)) return r(e);
		let a = _(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set();
		for (let e of i) {
			let r = e.length === 1 ? x(a.filter((t) => t._id === e[0]).map((e) => ({
				...e,
				...ua(t, p().distance)
			}))) : (() => {
				let n = Ga(a, { run: e }, t, {
					tolerance: 0,
					width: 0,
					distance: p().distance,
					noted: v(),
					limited: m(),
					grid: null,
					newId: P
				});
				return !n || "error" in n ? n ? n.error : "unclear" : n.edit;
			})();
			if (typeof r == "string") return n.push("info", Pa[r]), Promise.resolve(!1);
			for (let e of r.create) s.set(e._id, e);
			for (let e of r.update) (s.has(e._id) ? s : o).set(e._id, e);
			for (let e of r.remove) c.add(e), o.delete(e), s.delete(e);
			let i = new Map([...r.update, ...r.create].map((e) => [e._id, e]));
			a = [...a.filter((e) => !r.remove.includes(e._id) && !i.has(e._id)), ...i.values()];
		}
		return b({
			create: [...s.values()],
			update: [...o.values()],
			remove: [...c]
		}, `换了墙的种类（${e.length} 段）`);
	}
	function he(e) {
		let t = (e) => [`${e.c[0]},${e.c[1]}`, `${e.c[2]},${e.c[3]}`], n = new Set(e), r = [];
		for (let i of e) {
			if (!n.delete(i)) continue;
			let e = [i];
			for (let r = 0; r < e.length; r++) for (let i of [...n]) t(i).some((n) => t(e[r]).includes(n)) && (n.delete(i), e.push(i));
			r.push(e.map((e) => e._id));
		}
		return r;
	}
	let _e = (e, t, n) => ue(e, (e) => {
		let r = (n === 30 || n === 40) && (t === "sight" || t === "light"), i = e.threshold ?? {};
		return {
			[t]: n,
			...r && i[t] == null ? { threshold: {
				attenuation: !0,
				...i,
				[t]: 2 * p().distance
			} } : {}
		};
	}, "改了墙的阻挡"), ve = (e, t) => ue(e, (e) => ({ flags: ct(e, t && D(t)).flags }), "改了墙高"), ye = (e) => {
		let t = $e(e), n = E();
		return t ? {
			bottom: t[0] - n,
			top: t[1] - n
		} : null;
	}, xe = (t) => ue(t, (t) => e(t).dir ? { dir: Ea(t).dir } : {}, "换了挡路的一边"), Se = (t, n) => ue(t, (t) => e(Ft(t, m())).door ? { ds: n } : {}, n === 2 ? "门锁上了" : n === 1 ? "门开了" : "门关上了");
	function I(e, t, r) {
		let i = _().find((t) => t._id === e);
		if (!i) return Promise.resolve(!1);
		let a = ka(i, t, P);
		if ("error" in a) return n.push("info", "切口太靠端头了"), Promise.resolve(!1);
		if (!r) return b(a, "断开了墙");
		let o = [...a.update, ...a.create], s = a.create[0], c = Ta(o, s.c[0] === i.c[0] && s.c[1] === i.c[1] ? {
			x: s.c[2],
			y: s.c[3]
		} : {
			x: s.c[0],
			y: s.c[1]
		}, r);
		if (!c) return n.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1);
		let l = new Map(c.update.map((e) => [e._id, e]));
		return b({
			create: a.create.map((e) => l.get(e._id) ?? e),
			update: a.update.map((e) => l.get(e._id) ?? e),
			remove: []
		}, "拉出了一个拐点");
	}
	let Ce = {
		junction: "这里不是正好两段，并不了",
		differs: "两边设置不一样（种类、阻挡、楼层或朝向），没有并",
		noted: "两边都挂着笔记或关联，没有并"
	};
	function we(e) {
		let t = Aa(_(), e, v());
		return "error" in t ? (n.push("info", Ce[t.error]), Promise.resolve(!1)) : b(t, "并成了一段");
	}
	function Te(t) {
		if (t.length === 1) return M(t[0]);
		let n = _(), r = new Set(t), i = x(), a = /* @__PURE__ */ new Map();
		for (let o of t) {
			let t = n.find((e) => e._id === o);
			if (!t) continue;
			let s = Ft(t, m()), c = e(s).door, l = !c && de(s) === "window", u = c || l ? (c ? wa : ja)(n.filter((e) => e._id === o || !r.has(e._id)), o, v()) : x([], [], [o]), d = u.update.some((e) => r.has(e._id)) ? x([], [], [o]) : u;
			for (let e of d.update) a.set(e._id, e);
			for (let e of d.remove) i.remove.push(e), a.delete(e);
			n = n.filter((e) => !d.remove.includes(e._id)).map((e) => a.get(e._id) ?? e);
		}
		return i.update = [...a.values()], b(i, `删掉了 ${t.length} 段墙`);
	}
	let Ee = (e) => {
		let t = p().size;
		return b(x([], le(e).map((e) => ({
			...structuredClone(e),
			_id: P(),
			c: e.c.map((e) => e + t)
		}))), "复制了墙");
	}, L = g(() => {
		let e = t.current;
		if (!e) return [];
		let n = rt(e), r = e.grid?.size || 100, i = t.level?._id, a = [];
		for (let t of e.regions ?? []) {
			let e = Xa(t), o = Array.isArray(t.levels) ? t.levels : [];
			if (!e || i && o.length && !o.includes(i)) continue;
			let s;
			try {
				s = w(Array.isArray(t.shapes) ? t.shapes : [], r, (e, t) => [e - n.x, t - n.y]);
			} catch (e) {
				console.warn("[trpg-assistant] 困难地形区域形状算不出，当没有", t._id, e);
				continue;
			}
			a.push({
				polygons: s,
				by: e,
				shown: !(m() && t.hidden === !0)
			});
		}
		for (let e of t.sceneLayers) {
			let n = e.features.filter((e) => e.properties?.[Ja] === !0), r = n.length ? l(t.base, e) : null;
			if (r) for (let i of n) {
				let n = i.geometry, o = n?.type === "Polygon" ? [n.coordinates] : n?.type === "MultiPolygon" ? n.coordinates : [];
				if (!o.length) continue;
				let s = e.secretField && i.properties?.[e.secretField] === !0 || ce(t.hiddenKeys, e, i);
				a.push({
					polygons: o.map((e) => e.map((e) => e.map((e) => r(e[0], e[1])))),
					by: null,
					shown: !s
				});
			}
		}
		return a;
	}), R = Ot(), Oe = fe(), Ae = g(() => R.specs?.movement ?? null);
	function Me(e) {
		let t = f(e);
		if (!t.personId) return t.runtime?.moves ?? null;
		let n = Oe.rows.find((e) => e.id === t.personId);
		return n?.moves ?? (n?.speed == null ? null : { [Ae.value?.modes[0]?.id ?? ""]: n.speed });
	}
	let Pe = (e) => dn(Ae.value, Me(e)), Fe = (e) => Ne(Pe(e), Ae.value, e.movementAction), Ie = (e) => t.current ? R.spot(t.current._id, e)?.token ?? null : null;
	function Le(e) {
		let t = e.flatMap((e) => {
			let t = Ie(e);
			return t ? [Pe(t)] : [];
		});
		return (t[0] ?? []).filter((e) => t.every((t) => t.some((t) => t.id === e.id)));
	}
	async function ze(e, r) {
		let i = t.current?._id, a = e.flatMap((e) => {
			let t = Ie(e);
			return t && i && Fe(t)?.id !== r ? [{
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
			return await t.writeTokens(a), !0;
		} catch (e) {
			return n.error(`没改成：${Ko(e)}`), !1;
		}
	}
	let Be = g(() => t.local?.moveStyle[t.current?._id ?? ""] ?? (_().length ? "tactical" : "free"));
	function Ve(e) {
		let n = t.current?._id;
		t.local && n && (t.local.moveStyle[n] = e);
	}
	let z = {
		key: "",
		list: []
	}, Ue = g(() => {
		let e = t.current ? ao(_(), t.level?._id, m()) : [], n = `${t.current?._id}|${t.level?._id}|${m()}|${JSON.stringify(e)}`;
		return n !== z.key && (z = {
			key: n,
			list: e
		}), z.list;
	}), Ge = g(() => t.gridOn?.diagonals ?? "equidistant"), Ke = (e) => ({
		width: Number(e.width ?? 1),
		height: Number(e.height ?? 1),
		...typeof e.shape == "number" ? { shape: e.shape } : {}
	}), qe = (e, t, n) => (r) => {
		let i = S({
			x: 0,
			y: 0,
			...t
		}, e), a = F({
			x: r.x - i.width / 2,
			y: r.y - i.height / 2,
			...t
		}, e).map((t) => Qa(L.value, mt(e, t), n?.id ?? Ae.value?.modes[0]?.id ?? "", n?.airborne ?? !1));
		return a.length ? Math.max(...a) : 1;
	}, Je = (e) => S({
		x: 0,
		y: 0,
		...e
	}, Ye(t.current));
	function B(e, n, r) {
		let i = t.current, a = rt(i), o = R.placeAt(i._id, e, n, r), s = Je(n);
		return {
			x: o.x - a.x + s.width / 2,
			y: o.y - a.y + s.height / 2
		};
	}
	let Xe = g({
		get: () => t.local?.route !== !1,
		set: (e) => {
			t.local && (t.local.route = e);
		}
	}), Ze = {
		for: [],
		byKey: /* @__PURE__ */ new Map()
	};
	function Qe(e, n) {
		let i = r.workspace ? a.svc().rules.get(r.workspace.ruleId)?.family ?? null : null, o = t.gridOn, s = Ct(pe(i), o?.units ?? "", n, Math.max(e.width, e.height)), { hard: c, vaults: l } = lo(Ue.value, s);
		if (!l.length || !s.vault || !o?.distance) return { hard: c };
		let u = s.vault.cost / o.distance;
		return {
			hard: c,
			toll: (e, t) => po(l, e, t) * u
		};
	}
	function et(e, n, r, i, a, o = 0) {
		let s = [
			Ue.value,
			L.value,
			Ge.value,
			t.gridOn,
			t.current?._id,
			t.local?.sight,
			t.fogNow,
			t.fogGate
		];
		(s.some((e, t) => e !== Ze.for[t]) || Ze.byKey.size > 200) && (Ze = {
			for: s,
			byKey: /* @__PURE__ */ new Map()
		});
		let c = Je(r), l = [
			e.x,
			e.y,
			n.x,
			n.y,
			c.width,
			c.height,
			i?.id,
			a,
			o
		].join(), u = Ze.byKey.get(l);
		if (!u) {
			let s = t.gridOn, d = rt(t.current), f = Qe(r, a), p = o === 0 ? f.hard : f.hard.filter((e) => !tt(e) || o !== 2 && e.ds !== 0);
			u = Uo({
				from: e,
				to: n,
				grid: s,
				cell: Math.max(1, Math.min(c.width, c.height)),
				rule: Ge.value,
				blockers: p,
				...f.toll ? { toll: f.toll } : {},
				width: d.width,
				height: d.height,
				multiplier: s ? qe(s, r, i) : () => 1
			}), Ze.byKey.set(l, u);
		}
		return u;
	}
	let tt = (e) => e.door !== 0 && (!m() || t.knownAt({
		x: (e.seg[0] + e.seg[2]) / 2,
		y: (e.seg[1] + e.seg[3]) / 2
	})), it = (e) => tt(e) ? e.ds === 2 ? "前面的门锁着" : "前面的门关着" : m() ? "前方受阻" : "被墙挡住了";
	function at(e) {
		for (let t = e.length - 1; t > 0; t--) {
			let n = e[t - 1], r = e[t];
			if (Math.hypot(r.x - n.x, r.y - n.y) > .5) return Math.round(je(n, r));
		}
		return null;
	}
	function ot(e, n, r, i, a) {
		let o = Je(i), s = t.gridOn?.size ?? 0, c = [];
		if (a && s) {
			for (let e = -2; e <= 2; e++) for (let t = -2; t <= 2; t++) {
				let n = B({
					x: r.x + e * s / 2,
					y: r.y + t * s / 2
				}, i, !0);
				c.some((e) => e.x === n.x && e.y === n.y) || c.push(n);
			}
			c.sort((e, t) => Math.hypot(e.x - r.x, e.y - r.y) - Math.hypot(t.x - r.x, t.y - r.y));
		}
		return So(e, n, r, Math.min(o.width, o.height) / 2, c);
	}
	function st(e, t, n, r, i, a) {
		let o = [e], s = !1;
		for (let e of t) {
			let t = o.at(-1), c = a + (e.up ?? 0), { hard: l } = Qe(n, c);
			if (xo(l, t, e)) {
				o.push(e);
				continue;
			}
			if (Xe.value && i.route !== !1) {
				let a = et({
					x: t.x,
					y: t.y
				}, {
					x: e.x,
					y: e.y
				}, n, r, c, 0).run(i.deadline);
				if (a === void 0) s = !0;
				else if (a) {
					o.push(...a.slice(1, -1).map((e) => ({
						...e,
						...t.up ? { up: t.up } : {}
					})), e);
					continue;
				}
				if (!s && l.some(tt)) {
					for (let a of [1, 2]) {
						let u = et({
							x: t.x,
							y: t.y
						}, {
							x: e.x,
							y: e.y
						}, n, r, c, a).run(i.deadline);
						if (u === void 0) {
							s = !0;
							break;
						}
						if (!u) continue;
						let d = [
							t,
							...u.slice(1, -1).map((e) => ({
								...e,
								...t.up ? { up: t.up } : {}
							})),
							e
						], f = mo(l, d);
						if (!f.length) {
							o.push(...d.slice(1));
							break;
						}
						let p = f[0], m = [...o.slice(0, -1), ...d];
						for (let t = 0; t + 1 < d.length; t++) {
							let r = d[t], a = d[t + 1];
							if (t > 0 && o.push(r), !xo([p], r, a)) {
								let s = bo(l, r, a), c = ot(l, r, s.at, n, i.snap);
								return Math.hypot(c.x - r.x, c.y - r.y) > .5 && o.push({
									x: c.x,
									y: c.y,
									...e.up ? { up: e.up } : {}
								}), {
									path: o,
									by: s.by?.door ? s.by : p,
									previewPath: m,
									previewTail: d.slice(t + 1),
									doorsToOpen: f.length
								};
							}
						}
						return {
							path: o,
							by: p,
							previewPath: m,
							previewTail: d.slice(1),
							doorsToOpen: f.length
						};
					}
					if (!s && o.at(-1) === e) continue;
				}
			}
			let u = bo(l, t, e), d = ot(l, t, u.at, n, i.snap);
			return Math.hypot(d.x - t.x, d.y - t.y) > .5 && o.push({
				x: d.x,
				y: d.y,
				...e.up ? { up: e.up } : {}
			}), {
				path: o,
				by: u.by,
				...s ? { pending: s } : {}
			};
		}
		return {
			path: o,
			by: null
		};
	}
	function lt(e, n, r, i) {
		let a = t.gridOn;
		if (!a) return {
			cost: null,
			distance: null,
			units: "",
			band: null
		};
		let o = zo(a, e, Ge.value, qe(a, n, r), r?.surcharge ?? !1, e.map((e) => (e.up ?? 0) / (a.distance || 5)), (t, r, a) => Qe(n, i + (e[a].up ?? 0)).toll?.(t, r) ?? 0), s = Math.round(o.cost * a.distance * 10) / 10;
		return {
			cost: o,
			distance: s,
			units: a.units,
			band: r && nn(a.units) ? We(s, r.feet) : null
		};
	}
	function ut(e, n, r) {
		let i = Ie(e);
		if (!i || !n.length) return null;
		let a = Ke(i), o = on(t.current, i), s = Fe(i), c = n.at(-1).up ?? 0, l = {
			...B(n.at(-1), a, r.snap),
			...c ? { up: c } : {}
		};
		if (!r.tactical) return {
			subject: dt(i),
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
		let u = Number(i.elevation) || 0, d = st(o, [...n.slice(0, -1), l], a, s, r, u), f = d.previewPath ?? d.path;
		return {
			subject: dt(i),
			token: i,
			box: a,
			path: d.path,
			want: l,
			mode: s,
			...lt(f, a, s, u),
			by: d.by,
			...d.pending ? { pending: !0 } : {},
			...d.previewPath ? {
				previewPath: d.previewPath,
				previewTail: d.previewTail,
				doorsToOpen: d.doorsToOpen
			} : {}
		};
	}
	let dt = (e) => {
		let t = f(e).personId;
		return {
			kind: "token",
			tokenId: e._id,
			...t ? { personId: t } : {}
		};
	}, ft = g({
		get: () => !!t.local?.follow,
		set: (e) => {
			t.local && (t.local.follow = e);
		}
	});
	function ht() {
		ft.value && (ft.value = !1, n.push("info", "自动跟随已关"));
	}
	let gt = g(() => new Map(ge(t.wholeMap ?? {}).flatMap((e) => {
		let t = f(e.token).personId;
		return t && !e.folded ? [[t, `${e.scene}|${e.token.level ?? ""}`]] : [];
	}))), _t = g(() => R.teams.flatMap((e) => {
		let n = /* @__PURE__ */ new Map();
		for (let t of e.ids) {
			let e = gt.value.get(t);
			e && n.set(e, [...n.get(e) ?? [], t]);
		}
		return [...n].flatMap(([n, r]) => r.length > 1 ? [[He(t.wholeMap, e, (e) => r.includes(e)), n]] : []);
	}));
	N(_t, (e, n) => {
		!t.stepping && n.some(([e, t]) => {
			let n = gt.value.get(e);
			return !!n && n !== t;
		}) && ht();
	}, { flush: "sync" });
	function vt(e) {
		let n = e ? R.teams.find((t) => t.ids.includes(e)) : void 0;
		if (!n) return null;
		let r = R.stateOfTeam(n.who).here, i = n.ids.flatMap((e) => r.find((t) => f(t.token).personId === e)?.token ?? []);
		if (i.length < 2) return null;
		let a = He(t.wholeMap, n, (e) => i.some((t) => f(t).personId === e));
		return {
			leader: a === e,
			followers: i.filter((e) => f(e).personId !== a)
		};
	}
	function yt(e, n) {
		let r = vt(f(e.token).personId), i = Ye(t.current), a = t.current, o = {
			plans: [],
			lagged: []
		};
		if (!r?.leader || !a) return o;
		let s = e.path[0], c = e.path.at(-1);
		if (Math.hypot(c.x - s.x, c.y - s.y) <= .5) return o;
		let l = Wo(e.path, i?.size ?? 100), u = r.followers.filter((e) => e.locked !== !0), d = u.map((e) => on(a, e)), p = (e, t) => {
			let n = Je(t);
			return {
				...t,
				x: e.x - n.width / 2,
				y: e.y - n.height / 2
			};
		}, m = (e, t) => F(p(e, t), i).map((e) => `${e.i},${e.j}`), h = /* @__PURE__ */ new Set([e.token._id, ...u.map((e) => e._id)]), g = kt(), _ = (a.tokens ?? []).filter((e) => !h.has(e._id) && (!g || !e.level || e.level === g)), v = /* @__PURE__ */ new Set([..._.flatMap((e) => m(on(a, e), Ke(e))), ...m(e.path.at(-1), e.box)]), y = [..._.map((e) => p(on(a, e), Ke(e))), p(e.path.at(-1), e.box)], b = (e, t) => m(e, t).every((e) => !v.has(e)), x = (e, t) => {
			for (let n of m(e, t)) v.add(n);
			y.push(p(e, t));
		};
		return u.forEach((e, t) => {
			let r = Ke(e), s = on(a, e), c = Fe(e), u = Go(l, t + 1, d), f = (t, i) => {
				let a = Number(e.elevation) || 0, o = n.tactical ? st(s, [...t.slice(0, -1), i], r, c, n, a) : {
					path: [s, i],
					by: null
				};
				return {
					subject: dt(e),
					token: e,
					box: r,
					path: o.path,
					want: i,
					mode: c,
					...n.tactical ? lt(o.path, r, c, a) : {
						cost: null,
						distance: null,
						units: "",
						band: null
					},
					by: o.by
				};
			}, p = u ? [u, ...Array.from({ length: Math.max(0, Math.min(u.length - 1, l.length - t - 2)) }, (e, n) => l.slice(0, l.length - t - 2 - n))] : [], m = null, h = null, _ = (e) => !e.by && b(e.path.at(-1), r) ? (m = e, !0) : (e.by && (h ??= e), !1);
			for (let e of p) {
				let t = B(e.at(-1), r, n.snap);
				if (b(t, r) && (_(f(e, t)) || n.tactical && e.length > 1 && _(f([t], t)))) break;
			}
			let v = (e) => {
				let t = rt(a), n = Je(r), [o] = T(e, 1, [r], De(a, g, t), i, t, y);
				return !!o && !o.crowded && _(f([e, o], {
					x: o.x + n.width / 2,
					y: o.y + n.height / 2
				}));
			};
			if (!m && u && v(u.at(-1)), !m) {
				let e = h;
				if (e && b(e.path.at(-1), r) ? m = e : b(s, r) ? e && (m = {
					...e,
					path: [{
						x: s.x,
						y: s.y
					}]
				}) : v(s) || (m = e ?? (u ? f(u, B(u.at(-1), r, n.snap)) : null)), e && m && !o.lagged.includes(e)) {
					x(m.path.at(-1), r), o.plans.push(m), o.lagged.push({
						...e,
						path: m.path
					});
					return;
				}
			}
			m ? (o.plans.push(m), x(m.path.at(-1), r), m.by && o.lagged.push(m)) : x(s, r);
		}), o;
	}
	async function bt(e, r) {
		let i = t.current;
		if (!i || t.readOnly) return 0;
		let a = Ie(r), o = e.flatMap((e) => {
			let t = e === r ? null : Ie(e);
			return t && t.locked !== !0 ? [t] : [];
		});
		if (!a || !o.length) return 0;
		let s = Ye(i), c = rt(i), l = kt(), u = new Set(o.map((e) => e._id)), d = (i.tokens ?? []).filter((e) => !u.has(e._id) && (!l || !e.level || e.level === l)).map((e) => ({
			...Ke(e),
			x: Number(e.x) - c.x,
			y: Number(e.y) - c.y
		})), f = T(on(i, a), o.length, o.map(Ke), De(i, l, c), s, c, d), p = o.flatMap((e, t) => f[t].crowded ? [] : [{
			scene: i._id,
			id: e._id,
			token: {
				...e,
				x: Math.round(f[t].x + c.x),
				y: Math.round(f[t].y + c.y)
			}
		}]), m = o.length - p.length;
		if (p.length) try {
			await t.writeTokens(p);
		} catch (e) {
			return n.error(`没移动成：${Ko(e)}`), 0;
		}
		return m && n.info(`${m} 枚周围没有空位，留在原处`), m;
	}
	let xt = 0, St = V(null), wt = /* @__PURE__ */ new Set(), Tt = (e) => {
		for (let t of wt) t(e);
	}, Et = (e) => (wt.add(e), () => wt.delete(e)), Dt = /* @__PURE__ */ new WeakMap(), kt = () => t.level?._id ?? null, At = (e, n) => ({
		sceneId: t.current._id,
		levelId: kt(),
		at: e,
		elevation: n
	});
	function jt(e) {
		let t = e.path.at(-1), n = Number(e.token.elevation ?? 0), r = n + (t.up ?? 0), i = e.previewPath ? lt(e.path, e.box, e.mode, n).cost : e.cost;
		return {
			subject: e.subject,
			from: At({
				x: e.path[0].x,
				y: e.path[0].y
			}, n),
			to: At({
				x: t.x,
				y: t.y
			}, r),
			path: e.path.map((e) => ({
				x: e.x,
				y: e.y
			})),
			cells: i?.cells ?? 0,
			cost: i?.cost ?? 0,
			difficultExtra: i?.extra ?? 0,
			...e.mode ? { mode: e.mode.id } : {},
			...e.by ? { blocked: Mt(e.by) } : {}
		};
	}
	let Mt = (e) => ({
		wallId: e.id,
		kind: e.door ? e.ds === 2 ? "locked-door" : "door" : "wall"
	}), Nt = V(null), Pt = () => {
		Nt.value = null;
	};
	function It(e, t, n = []) {
		Nt.value = {
			text: e,
			moved: n,
			actions: t.map((e) => ({
				...e,
				run: () => {
					Pt(), e.run();
				},
				...e.door ? { run: e.run } : {}
			}))
		};
	}
	let Lt = (e, t, n, r) => {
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
			...Je(t),
			name: n,
			looks: r
		};
	}, Rt = (e) => e.map((e) => Lt(e, e.box, R.nameOf(e.token), [R.lookOf(e.token)])), zt = (e, t) => ({
		label: e.ds === 2 ? "解锁并打开" : "开门",
		door: e.id,
		go: t,
		run: () => void u(e.id, 1)
	});
	function Bt(e) {
		let t = e[0];
		if (!t?.by) return null;
		let n = e.length > 1 ? `${e.length} 枚棋子` : R.nameOf(t.token), r = t.by, i = it(r), a = () => Vt(e.flatMap((e) => ut(e.subject.tokenId, [e.want], {
			tactical: !0,
			snap: !1
		}) ?? []), "move"), o = [{
			label: e.length > 1 ? `${e.length} 枚一起直接过去` : "直接过去",
			ghosts: Rt(e),
			run: () => void Ht(e.map((e) => ({
				id: e.subject.tokenId,
				at: e.want
			})))
		}];
		for (let [t, n] of e.entries()) n.by && tt(n.by) && e.findIndex((e) => e.by?.id === n.by.id) === t && o.push(zt(n.by, a));
		return {
			text: `${n}：${i}`,
			actions: o
		};
	}
	async function Vt(e, r, i = []) {
		let a = t.current;
		if (!a) return null;
		if (t.readOnly) return n.error("这个窗口只能查看，不能移动棋子"), null;
		Pt();
		let o = rt(a), s = e.filter((e) => e.path.length > 1 && (!!e.path.at(-1).up || Math.hypot(e.path.at(-1).x - e.path[0].x, e.path.at(-1).y - e.path[0].y) > .5)), c = i.length ? {
			text: `${i.map((e) => R.nameOf(e.token)).join("、")}没跟上`,
			actions: [{
				label: i.length > 1 ? `叫回 ${i.length} 名队员` : "叫过来",
				ghosts: Rt(i),
				run: () => void Ht(i.map((e) => ({
					id: e.subject.tokenId,
					at: e.want
				})))
			}]
		} : null, l = Bt(e.filter((e) => e.by && !i.some((t) => t.token._id === e.token._id))), u = l && c ? {
			text: `${l.text}；${c.text}`,
			actions: [...l.actions, ...c.actions]
		} : l ?? c, d = () => {
			u && It(u.text, u.actions, e.map((e) => e.token._id));
		};
		if (!s.length) return d(), null;
		let p = s.map((e) => {
			let t = e.path.at(-1), n = Je(e.box), i = r === "move" && e.token.locked !== !0 && f(e.token).autoTurn !== !1 ? at(e.path) : null;
			return {
				scene: a._id,
				id: e.token._id,
				token: {
					...e.token,
					x: Math.round(t.x - n.width / 2 + o.x),
					y: Math.round(t.y - n.height / 2 + o.y),
					...t.up ? { elevation: Number(e.token.elevation ?? 0) + t.up } : {},
					...i === null ? {} : { rotation: i }
				}
			};
		}), m = {
			id: ++xt,
			intent: r,
			actors: s.map(jt)
		}, h = t.undoMark();
		sn = !0;
		try {
			await t.writeTokens(p);
		} catch (e) {
			return n.error(`没移动成：${Ko(e)}`), null;
		} finally {
			sn = !1, cn = ln();
		}
		let g = t.undoMark();
		return g && g !== h && Dt.set(g, m), St.value = m, Tt({
			kind: "move",
			move: m
		}), d(), m;
	}
	function Ht(e) {
		return Vt(e.flatMap(({ id: e, at: t }) => {
			let n = ut(e, [t], {
				tactical: !1,
				snap: !1
			});
			return n ? [{
				...n,
				path: [n.path[0], n.want]
			}] : [];
		}), "teleport");
	}
	function Ut(e, t) {
		let n = e.flatMap((e) => ut(e.id, e.points, t) ?? []), r = t.tactical ? "move" : "place";
		if (ft.value && n.length === 1) {
			let e = vt(f(n[0].token).personId);
			if (e?.leader) {
				let e = yt(n[0], t);
				return Vt([...n, ...e.plans], r, e.lagged);
			}
			e && ht();
		}
		return Vt(n, r);
	}
	let Wt = {
		width: 1,
		height: 1
	};
	function Gt(e) {
		return R.stateOfTeam(e).folded.flatMap((e) => Pe(e.token).filter((e) => e.id === Ae.value?.modes[0]?.id)).sort((e, t) => e.feet - t.feet)[0] ?? null;
	}
	function Kt(e, n, r) {
		let i = R.stateOfTeam(e).marker;
		if (!i?.point || !t.current || !n.length) return null;
		let a = i.point, o = B(n.at(-1), Wt, r.snap), s = Gt(e);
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
		let c = qt(), l = st(a, [...n.slice(0, -1), o], Wt, s, r, c);
		return {
			from: a,
			path: l.path,
			want: o,
			mode: s,
			...lt(l.previewPath ?? l.path, Wt, s, c),
			by: l.by,
			...l.pending ? { pending: !0 } : {},
			...l.previewPath ? {
				previewPath: l.previewPath,
				previewTail: l.previewTail,
				doorsToOpen: l.doorsToOpen
			} : {}
		};
	}
	let qt = () => i(t.current, kt());
	async function Jt(e, n, r) {
		let i = Kt(e, n, r);
		if (!i) return;
		let a = i.path.at(-1), o = i.by;
		Pt();
		let s = o ? {
			text: `队伍：${it(o)}`,
			actions: [{
				label: "直接过去",
				ghosts: [Lt(i, Wt, "队伍", R.stateOfTeam(e).folded.slice(0, 1).map((e) => R.lookOf(e.token)))],
				run: () => void Jt(e, [i.want], {
					tactical: !1,
					snap: r.snap
				})
			}, ...tt(o) ? [zt(o, () => Jt(e, [i.want], {
				tactical: !0,
				snap: !1
			}).then(() => St.value))] : []]
		} : null, c = () => {
			s && It(s.text, s.actions);
		};
		if (Math.hypot(a.x - i.from.x, a.y - i.from.y) <= .5) {
			c();
			return;
		}
		let l = t.undoMark();
		sn = !0;
		try {
			await t.dragTeamToken(e, a);
		} finally {
			sn = !1, cn = ln();
		}
		let u = t.undoMark();
		if (!u || u === l) return;
		let d = {
			kind: "party-marker",
			who: e,
			memberIds: R.stateOfTeam(e).folded.flatMap((e) => f(e.token).personId ?? [])
		}, p = i.previewPath ? lt(i.path, Wt, i.mode, qt()).cost : i.cost, m = {
			id: ++xt,
			intent: r.tactical ? "move" : "place",
			actors: [{
				subject: d,
				from: At(i.from, qt()),
				to: At(a, qt()),
				path: [...i.path],
				cells: p?.cells ?? 0,
				cost: p?.cost ?? 0,
				difficultExtra: p?.extra ?? 0,
				...i.mode ? { mode: i.mode.id } : {},
				...o ? { blocked: Mt(o) } : {}
			}]
		};
		Dt.set(u, m), St.value = m, Tt({
			kind: "move",
			move: m
		}), c();
	}
	let Yt = g(() => t.gridOn?.distance || 5), Xt = (e) => i(t.current, typeof e.level == "string" ? e.level : kt()), Zt = (e) => Number(e.elevation ?? 0) - Xt(e);
	async function Qt(e, r, i = !0) {
		let a = t.current;
		if (!a || t.readOnly) return !1;
		let o = e.flatMap((e) => {
			let t = Ie(e);
			return t && t.locked !== !0 ? [t] : [];
		}).flatMap((e) => {
			let t = Math.round(r(e) * 100) / 100;
			return Number.isFinite(t) && t !== Number(e.elevation ?? 0) ? [{
				token: e,
				to: t
			}] : [];
		});
		if (!o.length) return !1;
		let s = t.gridOn, c = o.map(({ token: e, to: t }) => {
			let n = on(a, e), r = Number(e.elevation ?? 0), i = Fe(e), o = s ? Ro(0, 0, (t - r) / (s.distance || 5), Ge.value).cells : 0;
			return {
				subject: dt(e),
				from: At(n, r),
				to: At(n, t),
				path: [n],
				cells: o,
				cost: o * (i?.surcharge ? 2 : 1),
				difficultExtra: 0,
				...i ? { mode: i.id } : {}
			};
		}), l = t.undoMark();
		sn = !0;
		try {
			await t.writeTokens(o.map(({ token: e, to: t }) => ({
				scene: a._id,
				id: e._id,
				token: {
					...e,
					elevation: t
				}
			})));
		} catch (e) {
			return n.error(`没改成：${Ko(e)}`), !1;
		} finally {
			sn = !1, cn = ln();
		}
		let u = t.drawHistory.past.length, d = l ? Dt.get(l) : void 0;
		i && t.mergeSteps(l, `elevation:${a._id}:${[...e].sort().join()}`);
		let f = {
			id: ++xt,
			intent: Be.value === "tactical" ? "move" : "place",
			actors: c
		}, p = t.undoMark(), m = t.drawHistory.past.length < u, h = (e) => ({
			...e,
			from: d?.actors.find((t) => JSON.stringify(t.subject) === JSON.stringify(e.subject))?.from ?? e.from
		});
		return p && p !== l && Dt.set(p, m ? {
			...f,
			actors: c.map(h)
		} : f), St.value = f, Tt({
			kind: "move",
			move: f
		}), !0;
	}
	let $t = (e, t) => Qt(e, (e) => Number(e.elevation ?? 0) + t), en = (e, t) => Qt(e, (e) => Xt(e) + t, !1);
	async function tn(e, r) {
		let i = t.current, a = e.flatMap((e) => {
			let t = Ie(e);
			return t && t.locked !== !0 ? [t] : [];
		});
		if (!i || !a.length || t.readOnly) return !1;
		let o = t.undoMark(), s = kt();
		sn = !0;
		try {
			await t.writeTokens(a.map((e) => ({
				scene: i._id,
				id: e._id,
				token: {
					...e,
					level: r
				}
			})));
		} catch (e) {
			return n.error(`没移动成：${Ko(e)}`), !1;
		} finally {
			sn = !1, cn = ln();
		}
		t.openLevel(r);
		let c = a.map((e) => {
			let t = on(i, e), n = Number(e.elevation ?? 0), a = {
				sceneId: i._id,
				at: t,
				elevation: n
			};
			return {
				subject: dt(e),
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
			id: ++xt,
			intent: "teleport",
			actors: c
		}, u = t.undoMark();
		return u && u !== o && Dt.set(u, l), St.value = l, Tt({
			kind: "move",
			move: l
		}), !0;
	}
	async function rn(e, r, a = !0, o) {
		let c = t.current;
		if (!c) return !1;
		if (t.readOnly) return n.error("这个窗口只能查看，不能移动棋子"), !1;
		let l = e.flatMap((e) => {
			let t = R.spot(e.scene, e.id);
			return t && t.token.locked !== !0 ? [{
				from: e.scene,
				token: t.token
			}] : [];
		}), u = l[0];
		if (!u) return n.info(e.length ? "位置锁着，先解开" : "这枚棋子已经不在了"), !1;
		let d = kt(), f = rt(c), p = on(t.scenes.find((e) => e._id === u.from), u.token), m = t.wholeMap, h = {
			noteLinks: {
				remove: [],
				add: []
			},
			relLinks: {
				remove: [],
				add: []
			}
		}, g = [], _ = [];
		for (let [e, { from: n, token: u }] of l.entries()) {
			let l = t.scenes.find((e) => e._id === n), v = on(l, u), y = o?.[e], b = y ? {
				x: Math.round(y.x + f.x),
				y: Math.round(y.y + f.y)
			} : R.placeAt(c._id, {
				x: r.x + v.x - p.x,
				y: r.y + v.y - p.y
			}, Ke(u), a), x = fn(u.elevation, i(l, u.level), i(c, d)), S = n !== c._id && R.spot(c._id, u._id) ? P() : u._id, C = {
				...u,
				_id: S,
				...b,
				elevation: x,
				...d ? { level: d } : {}
			};
			if (n !== c._id) {
				g.push({
					scene: n,
					id: u._id,
					token: null
				});
				let e = be(m, oe(n, u._id), oe(c._id, S));
				m = s(m, e), h.noteLinks.remove.push(...e.noteLinks.remove), h.noteLinks.add.push(...e.noteLinks.add), h.relLinks.remove.push(...e.relLinks.remove), h.relLinks.add.push(...e.relLinks.add);
			}
			g.push({
				scene: c._id,
				id: S,
				token: C
			});
			let w = Je(Ke(u)), T = {
				x: b.x - f.x + w.width / 2,
				y: b.y - f.y + w.height / 2
			};
			_.push({
				subject: dt(C),
				from: {
					sceneId: n,
					levelId: typeof u.level == "string" ? u.level : null,
					at: v,
					elevation: Number(u.elevation ?? 0)
				},
				to: At(T, x),
				path: [T],
				cells: 0,
				cost: 0,
				difficultExtra: 0
			});
		}
		let v = t.undoMark();
		sn = !0;
		let y = l.some((e) => e.from !== c._id);
		try {
			await t.writeTokens(g, y ? h : void 0);
		} catch (e) {
			return n.error(`没移动成：${Ko(e)}`), !1;
		} finally {
			sn = !1, cn = ln();
		}
		let b = {
			id: ++xt,
			intent: "teleport",
			actors: _
		}, x = t.undoMark();
		return x && x !== v && Dt.set(x, b), St.value = b, Tt({
			kind: "move",
			move: b
		}), !0;
	}
	function H() {
		let e = t.current;
		if (!e) return [];
		let n = kt(), r = (e.tokens ?? []).filter((e) => !n || !e.level || e.level === n).map((t) => ({
			subject: dt(t),
			sceneId: e._id,
			levelId: n,
			at: on(e, t),
			elevation: Number(t.elevation ?? 0),
			rotation: Number(t.rotation ?? 0)
		})), i = R.teams.flatMap((t) => {
			let r = R.stateOfTeam(t.who);
			return r.markerHere && r.marker?.point && r.folded.length ? [{
				subject: {
					kind: "party-marker",
					who: t.who,
					memberIds: r.folded.flatMap((e) => f(e.token).personId ?? [])
				},
				sceneId: e._id,
				levelId: n,
				at: r.marker.point,
				elevation: qt(),
				rotation: 0
			}] : [];
		});
		return [...r, ...i];
	}
	let an = () => _().map((t) => {
		let n = e(t);
		return {
			id: t._id,
			c: t.c,
			sight: n.sight,
			light: n.light,
			side: ee(t),
			open: n.door > 0 && n.ds === 1
		};
	}), sn = !1, cn = "", ln = () => JSON.stringify(H().map((e) => [
		e.subject.kind === "token" ? e.subject.tokenId : e.subject.who,
		e.sceneId,
		e.levelId,
		Math.round(e.at.x),
		Math.round(e.at.y),
		e.elevation
	]));
	return N(() => `${t.current?._id}|${t.level?._id}`, () => {
		Pt(), cn = ln(), Tt({ kind: "level" });
	}, { immediate: !0 }), N(() => t.wholeMap, () => {
		if (sn || t.stepping) return;
		let e = ln();
		if (e === cn) return;
		let n = new Map(JSON.parse(cn || "[]").map((e) => [e[0], e]));
		cn = e;
		let r = H().flatMap((e) => {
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
		r.length && (St.value = {
			id: ++xt,
			intent: "teleport",
			actors: r
		}, Tt({
			kind: "move",
			move: St.value
		}));
	}, { flush: "post" }), N(() => t.drawHistory, (e, t) => {
		let n = t.past.length && e.future.at(-1) === t.past.at(-1) ? t.past.at(-1) : null, r = t.future.length && e.past.at(-1) === t.future.at(-1) ? t.future.at(-1) : null, i = n ?? r;
		i && (cn = ln(), Tt({
			kind: n ? "undo" : "redo",
			move: Dt.get(i) ?? null
		}));
	}, { flush: "sync" }), {
		terrain: L,
		setDoor: u,
		wallById: o,
		walls: _,
		wallsAt: y,
		drawWalls: k,
		previewDoorway: ne,
		addDoorway: j,
		previewResize: ie,
		resizeDoor: ae,
		moveCorner: se,
		removeWall: M,
		setPreset: me,
		setSense: _e,
		setHeight: ve,
		heightOf: ye,
		flipWalls: xe,
		setDoors: Se,
		split: I,
		merge: we,
		removeWalls: Te,
		copyWalls: Ee,
		autoRoute: Xe,
		follow: ft,
		leading: vt,
		followPlans: yt,
		movesOf: Me,
		optionsOf: Pe,
		modeOf: Fe,
		sharedOptions: Le,
		setMode: ze,
		style: Be,
		setStyle: Ve,
		blockers: Ue,
		diagonals: Ge,
		plan: ut,
		planTeam: Kt,
		teamMode: Gt,
		moveTokens: Ut,
		moveTeam: Jt,
		sendHere: rn,
		heightStep: Yt,
		aboveOf: Zt,
		setElevations: Qt,
		rise: $t,
		setAbove: en,
		toLevel: tn,
		teleport: Ht,
		commitPlans: Vt,
		spread: bt,
		stuck: Nt,
		unstick: Pt,
		lastMove: St,
		onNotice: Et,
		observers: H,
		sightWalls: an
	};
}), Jo = class {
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
}, Yo = {
	ADD: "add",
	REMOVE: "remove"
}, Xo = { LENGTH: "length" }, Zo = class extends wn {
	constructor(e, t, n) {
		super(e), this.element = t, this.index = n;
	}
}, Qo = class extends xn {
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
		return this.get(Xo.LENGTH);
	}
	insertAt(e, t) {
		if (e < 0 || e > this.getLength()) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t), this.array_.splice(e, 0, t), this.updateLength_(), this.dispatchEvent(new Zo(Yo.ADD, t, e));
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
		return this.array_.splice(e, 1), this.updateLength_(), this.dispatchEvent(new Zo(Yo.REMOVE, t, e)), t;
	}
	setAt(e, t) {
		if (e >= this.getLength()) {
			this.insertAt(e, t);
			return;
		}
		if (e < 0) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t, e);
		let n = this.array_[e];
		this.array_[e] = t, this.dispatchEvent(new Zo(Yo.REMOVE, n, e)), this.dispatchEvent(new Zo(Yo.ADD, t, e));
	}
	updateLength_() {
		this.set(Xo.LENGTH, this.array_.length);
	}
	assertUnique_(e, t) {
		let n = this.array_;
		for (let r = 0, i = n.length; r < i; ++r) if (n[r] === e && r !== t) throw Error("Duplicate item added to a unique collection");
	}
}, $o = class extends wn {
	constructor(e, t, n) {
		super(e), this.map = t, this.frameState = n === void 0 ? null : n;
	}
}, es = class extends $o {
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
}, ts = {
	SINGLECLICK: "singleclick",
	CLICK: K.CLICK,
	DBLCLICK: K.DBLCLICK,
	POINTERDRAG: "pointerdrag",
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, ns = {
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, rs = class extends Hn {
	constructor(e, t) {
		super(e), this.map_ = e, this.clickTimeoutId_, this.emulateClicks_ = !1, this.dragging_ = !1, this.dragListenerKeys_ = [], this.moveTolerance_ = t === void 0 ? 1 : t, this.down_ = null;
		let n = this.map_.getViewport();
		if (!n) throw Error("Map viewport is required");
		this.activePointers_ = [], this.trackedTouches_ = {}, this.element_ = n, this.pointerdownListenerKey_ = W(n, ns.POINTERDOWN, this.handlePointerDown_, this), this.originalPointerMoveEvent_, this.relayedListenerKey_ = W(n, ns.POINTERMOVE, this.relayMoveEvent_, this), this.boundHandleTouchMove_ = this.handleTouchMove_.bind(this), this.element_.addEventListener(K.TOUCHMOVE, this.boundHandleTouchMove_, Qn ? { passive: !1 } : !1);
	}
	emulateClick_(e) {
		let t = new es(ts.CLICK, this.map_, e);
		this.dispatchEvent(t), this.clickTimeoutId_ === void 0 ? this.clickTimeoutId_ = setTimeout(() => {
			this.clickTimeoutId_ = void 0;
			let t = new es(ts.SINGLECLICK, this.map_, e);
			this.dispatchEvent(t);
		}, 250) : (clearTimeout(this.clickTimeoutId_), this.clickTimeoutId_ = void 0, t = new es(ts.DBLCLICK, this.map_, e), this.dispatchEvent(t));
	}
	updateActivePointers_(e) {
		let t = e, n = t.pointerId;
		if (t.type == ts.POINTERUP || t.type == ts.POINTERCANCEL) {
			delete this.trackedTouches_[n];
			for (let e in this.trackedTouches_) if (this.trackedTouches_[e].target !== t.target) {
				delete this.trackedTouches_[e];
				break;
			}
		} else (t.type == ts.POINTERDOWN || t.type == ts.POINTERMOVE) && (this.trackedTouches_[n] = t);
		this.activePointers_ = Object.values(this.trackedTouches_);
	}
	handlePointerUp_(e) {
		this.updateActivePointers_(e);
		let t = new es(ts.POINTERUP, this.map_, e, void 0, void 0, this.activePointers_);
		this.dispatchEvent(t), this.emulateClicks_ && !t.defaultPrevented && !this.dragging_ && this.isMouseActionButton_(e) && this.down_ && this.emulateClick_(this.down_), this.activePointers_.length === 0 && (this.dragListenerKeys_.forEach(Wn), this.dragListenerKeys_.length = 0, this.dragging_ = !1, this.down_ = null);
	}
	isMouseActionButton_(e) {
		return e.button === 0;
	}
	handlePointerDown_(e) {
		this.emulateClicks_ = this.activePointers_.length === 0, this.updateActivePointers_(e);
		let t = new es(ts.POINTERDOWN, this.map_, e, void 0, void 0, this.activePointers_);
		if (this.dispatchEvent(t), this.down_ = new PointerEvent(e.type, e), Object.defineProperty(this.down_, "target", {
			writable: !1,
			value: e.target
		}), this.dragListenerKeys_.length === 0) {
			let e = this.map_.getOwnerDocument(), t = this.element_;
			if (!t) return;
			if (this.dragListenerKeys_.push(W(e, ts.POINTERMOVE, this.handlePointerMove_, this), W(e, ts.POINTERUP, this.handlePointerUp_, this), W(t, ts.POINTERCANCEL, this.handlePointerUp_, this)), t.getRootNode && t.getRootNode() !== e) {
				let e = t.getRootNode();
				this.dragListenerKeys_.push(W(e, ts.POINTERUP, this.handlePointerUp_, this));
			}
		}
	}
	handlePointerMove_(e) {
		if (this.isMoving_(e)) {
			this.updateActivePointers_(e), this.dragging_ = !0;
			let t = new es(ts.POINTERDRAG, this.map_, e, this.dragging_, void 0, this.activePointers_);
			this.dispatchEvent(t);
		}
	}
	relayMoveEvent_(e) {
		this.originalPointerMoveEvent_ = e;
		let t = !!(this.down_ && this.isMoving_(e));
		this.dispatchEvent(new es(ts.POINTERMOVE, this.map_, e, t));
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
		this.relayedListenerKey_ &&= (Wn(this.relayedListenerKey_), void 0), e && e.removeEventListener(K.TOUCHMOVE, this.boundHandleTouchMove_), this.pointerdownListenerKey_ &&= (Wn(this.pointerdownListenerKey_), void 0), this.dragListenerKeys_.forEach(Wn), this.dragListenerKeys_.length = 0, this.element_ = void 0, super.disposeInternal();
	}
}, is = {
	POSTRENDER: "postrender",
	MOVESTART: "movestart",
	MOVEEND: "moveend",
	LOADSTART: "loadstart",
	LOADEND: "loadend"
}, as = {
	LAYERGROUP: "layergroup",
	SIZE: "size",
	TARGET: "target",
	VIEW: "view"
}, os = Infinity, ss = class {
	constructor(e, t) {
		this.priorityFunction_ = e, this.keyFunction_ = t, this.elements_ = [], this.priorities_ = [], this.queuedElements_ = {};
	}
	clear() {
		this.elements_.length = 0, this.priorities_.length = 0, Kn(this.queuedElements_);
	}
	dequeue() {
		let e = this.elements_, t = this.priorities_, n = e[0];
		e.length == 1 ? (e.length = 0, t.length = 0) : (e[0] = e.pop(), t[0] = t.pop(), this.siftUp_(0));
		let r = this.keyFunction_(n);
		return delete this.queuedElements_[r], n;
	}
	enqueue(e) {
		rr(!(this.keyFunction_(e) in this.queuedElements_), "Tried to enqueue an `element` that was already added to the queue");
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
}, cs = class extends ss {
	constructor(e, t) {
		super((t) => e.apply(null, t), (e) => e[0].getKey()), this.boundHandleTileChange_ = this.handleTileChange.bind(this), this.tileChangeCallback_ = t, this.tilesLoading_ = 0, this.tilesLoadingKeys_ = {};
	}
	enqueue(e) {
		let t = super.enqueue(e);
		return t && e[0].addEventListener(K.CHANGE, this.boundHandleTileChange_), t;
	}
	getTilesLoading() {
		return this.tilesLoading_;
	}
	handleTileChange(e) {
		let t = e.target, n = t.getState();
		if (n === Yn.LOADED || n === Yn.ERROR || n === Yn.EMPTY) {
			n !== Yn.ERROR && t.removeEventListener(K.CHANGE, this.boundHandleTileChange_);
			let e = t.getKey();
			e in this.tilesLoadingKeys_ && (delete this.tilesLoadingKeys_[e], --this.tilesLoading_), this.tileChangeCallback_();
		}
	}
	loadMoreTiles(e, t) {
		let n = 0;
		for (; this.tilesLoading_ < e && n < t && this.getCount() > 0;) {
			let e = this.dequeue()[0], t = e.getKey();
			e.getState() === Yn.IDLE && !(t in this.tilesLoadingKeys_) && (this.tilesLoadingKeys_[t] = !0, ++this.tilesLoading_, ++n, e.load());
		}
	}
};
function ls(e, t, n, r, i) {
	if (!e || !(n in e.wantedTiles) || !e.wantedTiles[n][t.getKey()]) return os;
	let a = e.viewState.center, o = r[0] - a[0], s = r[1] - a[1];
	return 65536 * Math.log(i) + Math.sqrt(o * o + s * s) / i;
}
// node_modules/ol/ViewHint.js
var us = {
	ANIMATING: 0,
	INTERACTING: 1
}, ds = {
	CENTER: "center",
	RESOLUTION: "resolution",
	ROTATION: "rotation"
};
// node_modules/ol/centerconstraint.js
function fs(e, t, n) {
	return (function(r, i, a, o, s) {
		if (!r) return;
		if (!i && !t) return r;
		let c = t ? 0 : a[0] * (i ?? 0), l = t ? 0 : a[1] * (i ?? 0), u = s ? s[0] : 0, d = s ? s[1] : 0, f = e[0] + c / 2 + u, p = e[2] - c / 2 + u, m = e[1] + l / 2 + d, h = e[3] - l / 2 + d;
		f > p && (f = (p + f) / 2, p = f), m > h && (m = (h + m) / 2, h = m);
		let g = Sr(r[0], f, p), _ = Sr(r[1], m, h);
		if (o && n && i) {
			let e = 30 * i;
			g += -e * Math.log(1 + Math.max(0, f - r[0]) / e) + e * Math.log(1 + Math.max(0, r[0] - p) / e), _ += -e * Math.log(1 + Math.max(0, m - r[1]) / e) + e * Math.log(1 + Math.max(0, r[1] - h) / e);
		}
		return [g, _];
	});
}
function ps(e) {
	return e;
}
// node_modules/ol/geom/flat/transform.js
function ms(e, t, n, r, i, a, o) {
	a ||= [], o ||= 2;
	let s = 0;
	for (let c = t; c < n; c += r) {
		let t = e[c], n = e[c + 1];
		a[s++] = i[0] * t + i[2] * n + i[4], a[s++] = i[1] * t + i[3] * n + i[5];
		for (let t = 2; t < o; t++) a[s++] = e[c + t];
	}
	return a && a.length != s && (a.length = s), a;
}
function hs(e, t, n, r, i, a, o) {
	o ||= [];
	let s = Math.cos(i), c = Math.sin(i), l = a[0], u = a[1], d = 0;
	for (let i = t; i < n; i += r) {
		let t = e[i] - l, n = e[i + 1] - u;
		o[d++] = l + t * s - n * c, o[d++] = u + t * c + n * s;
		for (let t = i + 2; t < i + r; ++t) o[d++] = e[t];
	}
	return o && o.length != d && (o.length = d), o;
}
function gs(e, t, n, r, i, a, o, s) {
	s ||= [];
	let c = o[0], l = o[1], u = 0;
	for (let o = t; o < n; o += r) {
		let t = e[o] - c, n = e[o + 1] - l;
		s[u++] = c + i * t, s[u++] = l + a * n;
		for (let t = o + 2; t < o + r; ++t) s[u++] = e[t];
	}
	return s && s.length != u && (s.length = u), s;
}
function _s(e, t, n, r, i, a, o) {
	o ||= [];
	let s = 0;
	for (let c = t; c < n; c += r) {
		o[s++] = e[c] + i, o[s++] = e[c + 1] + a;
		for (let t = c + 2; t < c + r; ++t) o[s++] = e[t];
	}
	return o && o.length != s && (o.length = s), o;
}
// node_modules/ol/geom/Geometry.js
var vs = Vn(), ys = [NaN, NaN], bs = class extends xn {
	constructor() {
		super(), this.extent_ = Qr(), this.extentRevision_ = -1, this.simplifiedGeometryMaxMinSquaredTolerance = 0, this.simplifiedGeometryRevision = 0, this.simplifyTransformedInternal = vn((e, t, n) => {
			if (!n) return this.getSimplifiedGeometry(t);
			let r = this.clone();
			return r.applyTransform(n), r.getSimplifiedGeometry(t);
		});
	}
	simplifyTransformed(e, t) {
		return this.simplifyTransformedInternal(this.getRevision(), e, t);
	}
	clone() {
		return Ur();
	}
	closestPointXY(e, t, n, r) {
		return Ur();
	}
	containsXY(e, t) {
		return this.closestPointXY(e, t, ys, Number.MIN_VALUE) === 0;
	}
	getClosestPoint(e, t) {
		return t ||= [NaN, NaN], this.closestPointXY(e[0], e[1], t, Infinity), t;
	}
	intersectsCoordinate(e) {
		return this.containsXY(e[0], e[1]);
	}
	computeExtent(e) {
		return Ur();
	}
	getExtent(e) {
		if (this.extentRevision_ != this.getRevision()) {
			let e = this.computeExtent(this.extent_);
			(isNaN(e[0]) || isNaN(e[1])) && Kr(e), this.extentRevision_ = this.getRevision();
		}
		return zr(this.extent_, e);
	}
	rotate(e, t) {
		Ur();
	}
	scale(e, t, n) {
		Ur();
	}
	simplify(e) {
		return this.getSimplifiedGeometry(e * e);
	}
	getSimplifiedGeometry(e) {
		return Ur();
	}
	getType() {
		return Ur();
	}
	applyTransform(e) {
		Ur();
	}
	intersectsExtent(e) {
		return Ur();
	}
	translate(e, t) {
		Ur();
	}
	transform(e, t) {
		let n = Pn(e);
		if (!n) return this;
		let r = n.getUnits() == "tile-pixels" ? function(e, r, i) {
			let a = n.getExtent(), o = n.getWorldExtent(), s = Fr(o) / Fr(a);
			kr(vs, o[0], o[3], s, -s, 0, 0, 0);
			let c = ms(e, 0, e.length, i, vs, r), l = Nr(n, t);
			return l ? l(c, c, i) : c;
		} : Nr(n, t);
		return r && this.applyTransform(r), this;
	}
}, xs = class extends bs {
	constructor() {
		super(), this.layout = "XY", this.stride = 2, this.flatCoordinates;
	}
	computeExtent(e) {
		return Yr(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	getCoordinates() {
		return Ur();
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
		this.stride = Cs(e), this.layout = e, this.flatCoordinates = t;
	}
	setCoordinates(e, t) {
		Ur();
	}
	setLayout(e, t, n) {
		let r;
		if (e) r = Cs(e);
		else {
			for (let e = 0; e < n; ++e) {
				if (t.length === 0) {
					this.layout = "XY", this.stride = 2;
					return;
				}
				t = t[0];
			}
			r = t.length, e = Ss(r);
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
			hs(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
	scale(e, t, n) {
		t === void 0 && (t = e), n ||= Pr(this.getExtent());
		let r = this.getFlatCoordinates();
		if (r) {
			let i = this.getStride();
			gs(r, 0, r.length, i, e, t, n, r), this.changed();
		}
	}
	translate(e, t) {
		let n = this.getFlatCoordinates();
		if (n) {
			let r = this.getStride();
			_s(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
};
function Ss(e) {
	let t;
	return e == 2 ? t = "XY" : e == 3 ? t = "XYZ" : e == 4 && (t = "XYZM"), t;
}
function Cs(e) {
	let t;
	return e == "XY" ? t = 2 : e == "XYZ" || e == "XYM" ? t = 3 : e == "XYZM" && (t = 4), t;
}
function ws(e, t, n) {
	let r = e.getFlatCoordinates();
	if (!r) return null;
	let i = e.getStride();
	return ms(r, 0, r.length, i, t, n);
}
// node_modules/ol/geom/flat/area.js
function Ts(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1], s = 0, c = 0;
	for (; t < n; t += r) {
		let n = e[t] - a, r = e[t + 1] - o;
		i += c * n - s * r, s = n, c = r;
	}
	return i / 2;
}
function Es(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += Ts(e, t, o, r), t = o;
	}
	return i;
}
function Ds(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += Es(e, t, o, r), t = o[o.length - 1];
	}
	return i;
}
// node_modules/ol/geom/flat/closest.js
function Os(e, t, n, r, i, a, o) {
	let s = e[t], c = e[t + 1], l = e[n] - s, u = e[n + 1] - c, d;
	if (l === 0 && u === 0) d = t;
	else {
		let f = ((i - s) * l + (a - c) * u) / (l * l + u * u);
		if (f > 1) d = n;
		else if (f > 0) {
			for (let i = 0; i < r; ++i) o[i] = dr(e[t + i], e[n + i], f);
			o.length = r;
			return;
		} else d = t;
	}
	for (let t = 0; t < r; ++t) o[t] = e[d + t];
	o.length = r;
}
function ks(e, t, n, r, i) {
	let a = e[t], o = e[t + 1];
	for (t += r; t < n; t += r) {
		let n = e[t], r = e[t + 1], s = tr(a, o, n, r);
		s > i && (i = s), a = n, o = r;
	}
	return i;
}
function As(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = ks(e, t, o, r, i), t = o;
	}
	return i;
}
function js(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = As(e, t, o, r, i), t = o[o.length - 1];
	}
	return i;
}
function Ms(e, t, n, r, i, a, o, s, c, l, u) {
	if (t == n) return l;
	let d, f;
	if (i === 0) {
		if (f = tr(o, s, e[t], e[t + 1]), f < l) {
			for (d = 0; d < r; ++d) c[d] = e[t + d];
			return c.length = r, f;
		}
		return l;
	}
	u ||= [NaN, NaN];
	let p = t + r;
	for (; p < n;) if (Os(e, p - r, p, r, o, s, u), f = tr(o, s, u[0], u[1]), f < l) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r, p += r;
	} else p += r * Math.max((Math.sqrt(f) - Math.sqrt(l)) / i | 0, 1);
	if (a && (Os(e, n - r, t, r, o, s, u), f = tr(o, s, u[0], u[1]), f < l)) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r;
	}
	return l;
}
function Ns(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = Ms(e, t, f, r, i, a, o, s, c, l, u), t = f;
	}
	return l;
}
function Ps(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = Ns(e, t, f, r, i, a, o, s, c, l, u), t = f[f.length - 1];
	}
	return l;
}
// node_modules/ol/geom/flat/deflate.js
function Fs(e, t, n, r) {
	for (let i = 0; i < r; ++i) e[t++] = n[i];
	return t;
}
function Is(e, t, n, r) {
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (let n = 0; n < r; ++n) e[t++] = a[n];
	}
	return t;
}
function Ls(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = Is(e, t, n[o], r);
		i[a++] = s, t = s;
	}
	return i.length = a, i;
}
function Rs(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = Ls(e, t, n[o], r, i[a]);
		s.length === 0 && (s[0] = t), i[a++] = s, t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/inflate.js
function zs(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = t; o < n; o += r) i[a++] = e.slice(o, o + r);
	return i.length = a, i;
}
function Bs(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = zs(e, t, s, r, i[a]), t = s;
	}
	return i.length = a, i;
}
function Vs(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = s.length === 1 && s[0] === t ? [] : Bs(e, t, s, r, i[a]), t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/simplify.js
function Hs(e, t, n, r, i, a, o) {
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
			let n = e[t], r = e[t + 1], i = _r(n, r, s, d, f, p);
			i > o && (u = t, o = i);
		}
		o > i && (c[(u - t) / r] = 1, a + r < u && l.push(a, u), u + r < n && l.push(u, n));
	}
	for (let n = 0; n < s; ++n) c[n] && (a[o++] = e[t + n * r], a[o++] = e[t + n * r + 1]);
	return o;
}
function Us(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = Hs(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function Ws(e, t) {
	return t * Math.round(e / t);
}
function Gs(e, t, n, r, i, a, o) {
	if (t == n) return o;
	let s = Ws(e[t], i), c = Ws(e[t + 1], i);
	t += r, a[o++] = s, a[o++] = c;
	let l, u;
	do
		if (l = Ws(e[t], i), u = Ws(e[t + 1], i), t += r, t == n) return a[o++] = l, a[o++] = u, o;
	while (l == s && u == c);
	for (; t < n;) {
		let n = Ws(e[t], i), d = Ws(e[t + 1], i);
		if (t += r, n == l && d == u) continue;
		let f = l - s, p = u - c, m = n - s, h = d - c;
		f * h == p * m && (f < 0 && m < f || f == m || f > 0 && m > f) && (p < 0 && h < p || p == h || p > 0 && h > p) ? (l = n, u = d) : (a[o++] = l, a[o++] = u, s = l, c = u, l = n, u = d);
	}
	return a[o++] = l, a[o++] = u, o;
}
function Ks(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = Gs(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function qs(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c], u = [];
		o = Ks(e, t, l, r, i, a, o, u), s.push(u), t = l[l.length - 1];
	}
	return o;
}
// node_modules/ol/geom/LinearRing.js
var Js = class e extends xs {
	constructor(e, t) {
		super(), this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, t !== void 0 && !Array.isArray(e[0]) ? this.setFlatCoordinates(t, e) : this.setCoordinates(e, t);
	}
	clone() {
		return new e(this.flatCoordinates.slice(), this.layout);
	}
	closestPointXY(e, t, n, r) {
		return r < Wr(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(ks(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), Ms(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	getArea() {
		return Ts(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getCoordinates() {
		return zs(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getSimplifiedGeometryInternal(t) {
		let n = [];
		return n.length = Hs(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, t, n, 0), new e(n, "XY");
	}
	getType() {
		return "LinearRing";
	}
	intersectsExtent(e) {
		return nr(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 1), this.flatCoordinates ||= [], this.flatCoordinates.length = Is(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
}, Ys = class e extends xs {
	constructor(e, t) {
		super(), this.setCoordinates(e, t);
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout);
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		let i = this.flatCoordinates, a = tr(e, t, i[0], i[1]);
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
		return Xr(this.flatCoordinates, e);
	}
	getType() {
		return "Point";
	}
	intersectsExtent(e) {
		return Gr(e, this.flatCoordinates[0], this.flatCoordinates[1]);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 0), this.flatCoordinates ||= [], this.flatCoordinates.length = Fs(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
};
// node_modules/ol/geom/flat/interiorpoint.js
function Xs(e, t, n, r, i, a, o) {
	let s, c, l, u, d, f, p, m = i[a + 1], h = [];
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (u = e[a - r], f = e[a - r + 1], s = t; s < a; s += r) d = e[s], p = e[s + 1], (m <= f && p <= m || f <= m && m <= p) && (l = (m - f) / (p - f) * (d - u) + u, h.push(l)), u = d, f = p;
	}
	let g = NaN, _ = -Infinity;
	for (h.sort(Fn), u = h[0], s = 1, c = h.length; s < c; ++s) {
		d = h[s];
		let i = Math.abs(d - u);
		i > _ && (l = (u + d) / 2, Ar(e, t, n, r, l, m) && (g = l, _ = i)), u = d;
	}
	return isNaN(g) && (g = i[a]), o ? (o.push(g, m, _), o) : [
		g,
		m,
		_
	];
}
function Zs(e, t, n, r, i) {
	let a = [];
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		a = Xs(e, t, s, r, i, 2 * o, a), t = s[s.length - 1];
	}
	return a;
}
// node_modules/ol/geom/flat/reverse.js
function Qs(e, t, n, r) {
	for (; t < n - r;) {
		for (let i = 0; i < r; ++i) {
			let a = e[t + i];
			e[t + i] = e[n - r + i], e[n - r + i] = a;
		}
		t += r, n -= r;
	}
}
// node_modules/ol/geom/flat/orient.js
function $s(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1];
	for (; t < n; t += r) {
		let n = e[t], r = e[t + 1];
		i += (n - a) * (r + o), a = n, o = r;
	}
	return i === 0 ? void 0 : i > 0;
}
function ec(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = $s(e, t, o, r);
		if (a === 0) {
			if (i && s || !i && !s) return !1;
		} else if (i && !s || !i && s) return !1;
		t = o;
	}
	return !0;
}
function tc(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		if (!ec(e, t, o, r, i)) return !1;
		o.length && (t = o[o.length - 1]);
	}
	return !0;
}
function nc(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = $s(e, t, o, r);
		(a === 0 ? i && s || !i && !s : i && !s || !i && s) && Qs(e, t, o, r), t = o;
	}
	return t;
}
function rc(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) t = nc(e, t, n[a], r, i);
	return t;
}
function ic(e, t) {
	let n = [], r = 0, i = 0, a;
	for (let o = 0, s = t.length; o < s; ++o) {
		let s = t[o], c = $s(e, r, s, 2);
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
var ac = class e extends xs {
	constructor(e, t, n) {
		super(), this.ends_ = [], this.flatInteriorPointRevision_ = -1, this.flatInteriorPoint_ = null, this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, this.orientedRevision_ = -1, this.orientedFlatCoordinates_ = null, t !== void 0 && n ? (this.setFlatCoordinates(t, e), this.ends_ = n) : this.setCoordinates(e, t);
	}
	appendLinearRing(e) {
		this.flatCoordinates ? An(this.flatCoordinates, e.getFlatCoordinates()) : this.flatCoordinates = e.getFlatCoordinates().slice(), this.ends_.push(this.flatCoordinates.length), this.changed();
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout, this.ends_.slice());
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		return r < Wr(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(As(this.flatCoordinates, 0, this.ends_, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), Ns(this.flatCoordinates, 0, this.ends_, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	containsXY(e, t) {
		return Ar(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, t);
	}
	getArea() {
		return Es(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride);
	}
	getCoordinates(e) {
		let t;
		return e === void 0 ? t = this.flatCoordinates : (t = this.getOrientedFlatCoordinates().slice(), nc(t, 0, this.ends_, this.stride, e)), Bs(t, 0, this.ends_, this.stride);
	}
	getEnds() {
		return this.ends_;
	}
	getFlatInteriorPoint() {
		if (this.flatInteriorPointRevision_ != this.getRevision()) {
			let e = Pr(this.getExtent());
			this.flatInteriorPoint_ = Xs(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, 0), this.flatInteriorPointRevision_ = this.getRevision();
		}
		return this.flatInteriorPoint_;
	}
	getInteriorPoint() {
		return new Ys(this.getFlatInteriorPoint(), "XYM");
	}
	getLinearRingCount() {
		return this.ends_.length;
	}
	getLinearRing(e) {
		return e < 0 || this.ends_.length <= e ? null : new Js(this.flatCoordinates.slice(e === 0 ? 0 : this.ends_[e - 1], this.ends_[e]), this.layout);
	}
	getLinearRings() {
		let e = this.layout, t = this.flatCoordinates, n = this.ends_, r = [], i = 0;
		for (let a = 0, o = n.length; a < o; ++a) {
			let o = n[a], s = new Js(t.slice(i, o), e);
			r.push(s), i = o;
		}
		return r;
	}
	getOrientedFlatCoordinates() {
		if (this.orientedRevision_ != this.getRevision()) {
			let e = this.flatCoordinates;
			ec(e, 0, this.ends_, this.stride) ? this.orientedFlatCoordinates_ = e : (this.orientedFlatCoordinates_ = e.slice(), this.orientedFlatCoordinates_.length = nc(this.orientedFlatCoordinates_, 0, this.ends_, this.stride)), this.orientedRevision_ = this.getRevision();
		}
		return this.orientedFlatCoordinates_;
	}
	getSimplifiedGeometryInternal(t) {
		let n = [], r = [];
		return n.length = Ks(this.flatCoordinates, 0, this.ends_, this.stride, Math.sqrt(t), n, 0, r), new e(n, "XY", r);
	}
	getType() {
		return "Polygon";
	}
	intersectsExtent(e) {
		return Dr(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 2), this.flatCoordinates ||= [];
		let n = Ls(this.flatCoordinates, 0, e, this.stride, this.ends_);
		this.flatCoordinates.length = n.length === 0 ? 0 : n[n.length - 1], this.changed();
	}
};
function oc(e) {
	if (Lr(e)) throw Error("Cannot create polygon from empty extent");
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
	return new ac(a, "XY", [a.length]);
}
// node_modules/ol/resolutionconstraint.js
function sc(e, t, n, r) {
	let i = Br(t) / n[0], a = Fr(t) / n[1];
	return r ? Math.min(e, Math.max(i, a)) : Math.min(e, Math.min(i, a));
}
function cc(e, t, n) {
	let r = Math.min(e, t);
	return r *= Math.log(1 + 50 * Math.max(0, e / t - 1)) / 50 + 1, n && (r = Math.max(r, n), r /= Math.log(1 + 50 * Math.max(0, n / e - 1)) / 50 + 1), Sr(r, n / 2, t * 2);
}
function lc(e, t, n, r) {
	return t = t === void 0 || t, (function(i, a, o, s) {
		if (i !== void 0) {
			let c = e[0], l = e[e.length - 1], u = n ? sc(c, n, o, !!r) : c;
			if (s) return t ? cc(i, u, l) : Sr(i, l, u);
			let d = Math.floor(zn(e, Math.min(u, i), a));
			return e[d] > u && d < e.length - 1 ? e[d + 1] : e[d];
		}
	});
}
function uc(e, t, n, r, i, a) {
	return r = r === void 0 || r, n = n === void 0 ? 0 : n, (function(o, s, c, l) {
		if (o !== void 0) {
			let u = i ? sc(t, i, c, !!a) : t;
			if (l) return r ? cc(o, u, n) : Sr(o, n, u);
			let d = Math.ceil(Math.log(t / u) / Math.log(e) - 1e-9), f = -s * .499999999 + .5, p = Math.floor(Math.log(t / Math.min(u, o)) / Math.log(e) + f), m = t / e ** +Math.max(d, p);
			return Sr(m, n, u);
		}
	});
}
function dc(e, t, n, r, i) {
	return n = n === void 0 || n, (function(a, o, s, c) {
		if (a !== void 0) {
			let o = r ? sc(e, r, s, !!i) : e;
			return !n || !c ? Sr(a, t, o) : cc(a, o, t);
		}
	});
}
// node_modules/ol/rotationconstraint.js
function fc(e) {
	if (e !== void 0) return 0;
}
function pc(e) {
	if (e !== void 0) return e;
}
function mc(e) {
	let t = 2 * Math.PI / e;
	return (function(e, n) {
		if (n) return e;
		if (e !== void 0) return e = Math.floor(e / t + .5) * t, e;
	});
}
function hc(e) {
	let t = e === void 0 ? ar(5) : e;
	return (function(e, n) {
		return n || e === void 0 ? e : Math.abs(e) <= t ? 0 : e;
	});
}
// node_modules/ol/View.js
var gc = 0, _c = class extends xn {
	constructor(e) {
		super(), this.on, this.once, this.un, e = Object.assign({}, e), this.hints_ = [0, 0], this.animations_ = [], this.updateAnimationKey_, this.projection_ = sr(e.projection, "EPSG:3857"), this.viewportSize_ = [100, 100], this.targetCenter_ = null, this.targetResolution_, this.targetRotation_, this.nextCenter_ = null, this.nextResolution_, this.nextRotation_, this.cancelAnchor_ = void 0, e.projection && G(), e.center && (e.center = Tn(e.center, this.projection_)), e.extent && (e.extent = kn(e.extent, this.projection_)), this.applyOptions_(e);
	}
	applyOptions_(e) {
		let t = Object.assign({}, e);
		for (let e in ds) delete t[e];
		this.setProperties(t, !0);
		let n = bc(e);
		this.maxResolution_ = n.maxResolution, this.minResolution_ = n.minResolution, this.zoomFactor_ = n.zoomFactor, this.resolutions_ = e.resolutions, this.padding_ = e.padding, this.minZoom_ = n.minZoom;
		let r = yc(e), i = n.constraint, a = xc(e);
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
			n.center && (n = Object.assign({}, n), n.center = Tn(n.center, this.getProjection())), n.anchor && (n = Object.assign({}, n), n.anchor = Tn(n.anchor, this.getProjection())), t[e] = n;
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
			n && vc(n, !0);
			return;
		}
		let i = Date.now(), a = this.targetCenter_.slice(), o = this.targetResolution_, s = this.targetRotation_, c = [];
		for (; r < t; ++r) {
			let e = arguments[r], t = {
				start: i,
				complete: !1,
				anchor: e.anchor,
				duration: e.duration === void 0 ? 1e3 : e.duration,
				easing: e.easing || Jn,
				callback: n
			};
			if (e.center && (t.sourceCenter = a, t.targetCenter = e.center.slice(), a = t.targetCenter), e.zoom === void 0 ? e.resolution && (t.sourceResolution = o, t.targetResolution = e.resolution, o = t.targetResolution) : (t.sourceResolution = o, t.targetResolution = this.getResolutionForZoom(e.zoom), o = t.targetResolution), e.rotation !== void 0) {
				t.sourceRotation = s;
				let n = Er(e.rotation - s + Math.PI, 2 * Math.PI) - Math.PI;
				t.targetRotation = s + n, s = t.targetRotation;
			}
			Sc(t) ? t.complete = !0 : i += t.duration, c.push(t);
		}
		this.animations_.push(c), this.setHint(us.ANIMATING, 1), this.updateAnimations_();
	}
	getAnimating() {
		return this.hints_[us.ANIMATING] > 0;
	}
	getInteracting() {
		return this.hints_[us.INTERACTING] > 0;
	}
	cancelAnimations() {
		this.setHint(us.ANIMATING, -this.hints_[us.ANIMATING]);
		let e;
		for (let t = 0, n = this.animations_.length; t < n; ++t) {
			let n = this.animations_[t];
			if (n[0].callback && vc(n[0].callback, !1), !e) for (let t = 0, r = n.length; t < r; ++t) {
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
					let e = c === 1 ? Er(a.targetRotation + Math.PI, 2 * Math.PI) - Math.PI : a.sourceRotation + c * (a.targetRotation - a.sourceRotation);
					if (a.anchor) {
						let t = this.constraints_.rotation(e, !0);
						this.targetCenter_ = this.calculateCenterRotate(t, a.anchor);
					}
					this.nextRotation_ = a.targetRotation, this.targetRotation_ = e;
				}
				if (this.applyTargetState_(!0), t = !0, !a.complete) break;
			}
			if (i) {
				this.animations_[n] = null, this.setHint(us.ANIMATING, -1), this.nextCenter_ = null, this.nextResolution_ = NaN, this.nextRotation_ = NaN;
				let e = r[0].callback;
				e && vc(e, !0);
			}
		}
		this.animations_ = this.animations_.filter(Boolean), t && this.updateAnimationKey_ === void 0 && (this.updateAnimationKey_ = requestAnimationFrame(this.updateAnimations_.bind(this)));
	}
	calculateCenterRotate(e, t) {
		let n, r = this.getCenterInternal();
		return r !== void 0 && (n = [r[0] - t[0], r[1] - t[1]], mr(n, e - this.getRotation()), _n(n, t)), n;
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
		return e && On(e, this.getProjection());
	}
	getCenterInternal() {
		return this.get(ds.CENTER);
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
		return Un(t, this.getProjection());
	}
	calculateExtentInternal(e) {
		e ||= this.getViewportSizeMinusPadding_();
		let t = this.getCenterInternal();
		rr(t, "The view center is not defined");
		let n = this.getResolution();
		rr(n !== void 0, "The view resolution is not defined");
		let r = this.getRotation();
		return rr(r !== void 0, "The view rotation is not defined"), Ir(t, n, r, e);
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
		return this.get(ds.RESOLUTION);
	}
	getResolutions() {
		return this.resolutions_;
	}
	getResolutionForExtent(e, t) {
		return this.getResolutionForExtentInternal(kn(e, this.getProjection()), t);
	}
	getResolutionForExtentInternal(e, t) {
		t ||= this.getViewportSizeMinusPadding_();
		let n = Br(e) / t[0], r = Fr(e) / t[1];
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
		return this.get(ds.ROTATION);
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
			r = Cc(r, this.getViewportSize_(), [e[0] / 2 + i[3], e[1] / 2 + i[0]], t, n);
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
			let i = zn(this.resolutions_, e, 1);
			t = i, n = this.resolutions_[i], r = i == this.resolutions_.length - 1 ? 2 : n / this.resolutions_[i + 1];
		} else n = this.maxResolution_, r = this.zoomFactor_;
		return t + Math.log(n / e) / Math.log(r);
	}
	getResolutionForZoom(e) {
		if (this.resolutions_?.length) {
			if (this.resolutions_.length === 1) return this.resolutions_[0];
			let t = Sr(Math.floor(e), 0, this.resolutions_.length - 2), n = this.resolutions_[t] / this.resolutions_[t + 1];
			return this.resolutions_[t] / n ** +Sr(e - t, 0, 1);
		}
		return this.maxResolution_ / this.zoomFactor_ ** +(e - this.minZoom_);
	}
	fit(e, t) {
		let n;
		if (rr(Array.isArray(e) || typeof e.getSimplifiedGeometry == "function", "Invalid extent or geometry provided as `geometry`"), Array.isArray(e)) rr(!Lr(e), "Cannot fit empty extent provided as `geometry`"), n = oc(kn(e, this.getProjection()));
		else if (e.getType() === "Circle") {
			let t = kn(e.getExtent(), this.getProjection());
			n = oc(t), n.rotate(this.getRotation(), Pr(t));
		} else {
			let t = Gn();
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
		let c = this.getRotation(), l = Math.sin(c), u = Math.cos(c), d = Pr(o);
		d[0] += (r[1] - r[3]) / 2 * s, d[1] += (r[0] - r[2]) / 2 * s;
		let f = d[0] * u - d[1] * l, p = d[1] * u + d[0] * l, m = this.getConstrainedCenter([f, p], s), h = t.callback ? t.callback : lr;
		t.duration === void 0 ? (this.targetResolution_ = s, this.targetCenter_ = m, this.applyTargetState_(!1, !0), vc(h, !0)) : this.animateInternal({
			resolution: s,
			center: m,
			duration: t.duration,
			easing: t.easing
		}, h);
	}
	centerOn(e, t, n) {
		this.centerOnInternal(Tn(e, this.getProjection()), t, n);
	}
	centerOnInternal(e, t, n) {
		this.setCenterInternal(Cc(e, t, n, this.getResolution(), this.getRotation()));
	}
	calculateCenterShift(e, t, n, r) {
		let i, a = this.padding_;
		if (a && e) {
			let o = this.getViewportSizeMinusPadding_(-n), s = Cc(e, r, [o[0] / 2 + a[3], o[1] / 2 + a[0]], t, n);
			i = [e[0] - s[0], e[1] - s[1]];
		}
		return i;
	}
	isDef() {
		return !!this.getCenterInternal() && this.getResolution() !== void 0;
	}
	adjustCenter(e) {
		let t = On(this.targetCenter_, this.getProjection());
		this.setCenter([t[0] + e[0], t[1] + e[1]]);
	}
	adjustCenterInternal(e) {
		let t = this.targetCenter_;
		this.setCenterInternal([t[0] + e[0], t[1] + e[1]]);
	}
	adjustResolution(e, t) {
		t &&= Tn(t, this.getProjection()), this.adjustResolutionInternal(e, t);
	}
	adjustResolutionInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.getViewportSize_(this.getRotation()), i = this.constraints_.resolution(this.targetResolution_ * e, 0, r, n);
		t && (this.targetCenter_ = this.calculateCenterZoom(i, t)), this.targetResolution_ *= e, this.applyTargetState_();
	}
	adjustZoom(e, t) {
		this.adjustResolution(this.zoomFactor_ ** +-e, t);
	}
	adjustRotation(e, t) {
		t &&= Tn(t, this.getProjection()), this.adjustRotationInternal(e, t);
	}
	adjustRotationInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.constraints_.rotation(this.targetRotation_ + e, n);
		t && (this.targetCenter_ = this.calculateCenterRotate(r, t)), this.targetRotation_ += e, this.applyTargetState_();
	}
	setCenter(e) {
		this.setCenterInternal(e && Tn(e, this.getProjection()));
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
		this.get(ds.ROTATION) !== r && this.set(ds.ROTATION, r), this.get(ds.RESOLUTION) !== a && (this.set(ds.RESOLUTION, a), this.set("zoom", this.getZoom(), !0)), o && this.get(ds.CENTER) && wr(this.get(ds.CENTER), o) || this.set(ds.CENTER, o), this.getAnimating() && !e && this.cancelAnimations(), this.cancelAnchor_ = void 0;
	}
	resolveConstraints(e, t, n) {
		e = e === void 0 ? 200 : e;
		let r = t || 0, i = this.constraints_.rotation(this.targetRotation_), a = this.getViewportSize_(i), o = this.constraints_.resolution(this.targetResolution_, r, a), s = this.constraints_.center(this.targetCenter_, o, a, !1, this.calculateCenterShift(this.targetCenter_, o, i, a));
		e === 0 && !this.cancelAnchor_ ? (this.targetResolution_ = o, this.targetRotation_ = i, this.targetCenter_ = s, this.applyTargetState_()) : (n ||= e === 0 ? this.cancelAnchor_ : void 0, this.cancelAnchor_ = void 0, this.getResolution() === o && this.getRotation() === i && this.getCenterInternal() && wr(this.getCenterInternal(), s) || (this.getAnimating() && this.cancelAnimations(), this.animateInternal({
			rotation: i,
			center: s,
			resolution: o,
			duration: e,
			easing: qn,
			anchor: n
		})));
	}
	beginInteraction() {
		this.resolveConstraints(0), this.setHint(us.INTERACTING, 1);
	}
	endInteraction(e, t, n) {
		n &&= Tn(n, this.getProjection()), this.endInteractionInternal(e, t, n);
	}
	endInteractionInternal(e, t, n) {
		this.getInteracting() && (this.setHint(us.INTERACTING, -1), this.resolveConstraints(e, t, n));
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
function vc(e, t) {
	setTimeout(function() {
		e(t);
	}, 0);
}
function yc(e) {
	if (e.extent !== void 0) {
		let t = e.smoothExtentConstraint === void 0 || e.smoothExtentConstraint;
		return fs(e.extent, e.constrainOnlyCenter, t);
	}
	let t = sr(e.projection, "EPSG:3857");
	if (e.multiWorld !== !0 && t.isGlobal()) {
		let e = t.getExtent().slice();
		return e[0] = -Infinity, e[2] = Infinity, fs(e, !1, !1);
	}
	return ps;
}
function bc(e) {
	let t, n, r, i = e.minZoom === void 0 ? gc : e.minZoom, a = e.maxZoom === void 0 ? 28 : e.maxZoom, o = e.zoomFactor === void 0 ? 2 : e.zoomFactor, s = e.multiWorld !== void 0 && e.multiWorld, c = e.smoothResolutionConstraint === void 0 || e.smoothResolutionConstraint, l = e.showFullExtent !== void 0 && e.showFullExtent, u = sr(e.projection, "EPSG:3857"), d = u.getExtent(), f = e.constrainOnlyCenter, p = e.extent;
	if (!s && !p && u.isGlobal() && (f = !1, p = d), e.resolutions !== void 0) {
		let o = e.resolutions;
		n = o[i], r = o[a] === void 0 ? o[o.length - 1] : o[a], t = e.constrainResolution ? lc(o, c, !f && p, l) : dc(n, r, c, !f && p, l);
	} else {
		let s = (d ? Math.max(Br(d), Fr(d)) : 360 * vr.degrees / u.getMetersPerUnit()) / 256 / 2 ** gc, m = s / 2 ** 28;
		n = e.maxResolution, n === void 0 ? n = s / o ** +i : i = 0, r = e.minResolution, r === void 0 && (r = e.maxZoom === void 0 ? m : e.maxResolution === void 0 ? s / o ** +a : n / o ** +a), a = i + Math.floor(Math.log(n / r) / Math.log(o)), r = n / o ** +(a - i), t = e.constrainResolution ? uc(o, n, r, c, !f && p, l) : dc(n, r, c, !f && p, l);
	}
	return {
		constraint: t,
		maxResolution: n,
		minResolution: r,
		minZoom: i,
		zoomFactor: o
	};
}
function xc(e) {
	if (e.enableRotation === void 0 || e.enableRotation) {
		let t = e.constrainRotation;
		return t === void 0 || t === !0 ? hc() : t === !1 ? pc : typeof t == "number" ? mc(t) : pc;
	}
	return fc;
}
function Sc(e) {
	return !(e.sourceCenter && e.targetCenter && !wr(e.sourceCenter, e.targetCenter) || e.sourceResolution !== e.targetResolution || e.sourceRotation !== e.targetRotation);
}
function Cc(e, t, n, r, i) {
	let a = Math.cos(-i), o = Math.sin(-i), s = e[0] * a - e[1] * o, c = e[1] * a + e[0] * o;
	return s += (t[0] / 2 - n[0]) * r, c += (n[1] - t[1] / 2) * r, o = -o, [s * a - c * o, c * a + s * o];
}
// node_modules/ol/css.js
var wc = "ol-hidden", Tc = "ol-selectable", Ec = "ol-unselectable", Dc = "ol-control", Oc = "ol-collapsed", kc = /* @__PURE__ */ RegExp("^\\s*(?=(?:(?:[-a-z]+\\s*){0,2}(italic|oblique))?)(?=(?:(?:[-a-z]+\\s*){0,2}(small-caps))?)(?=(?:(?:[-a-z]+\\s*){0,2}(bold(?:er)?|lighter|[1-9]00 ))?)(?:(?:normal|\\1|\\2|\\3)\\s*){0,3}((?:xx?-)?(?:small|large)|medium|smaller|larger|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx]))(?:\\s*\\/\\s*(normal|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx])?))?\\s*([-,\\\"\\'\\sa-z0-9]+?)\\s*$", "i"), Ac = [
	"style",
	"variant",
	"weight",
	"size",
	"lineHeight",
	"family"
], jc = {
	normal: 400,
	bold: 700
}, Mc = function(e) {
	let t = e.match(kc);
	if (!t) return null;
	let n = {
		lineHeight: "normal",
		size: "1.2em",
		style: "normal",
		weight: "400",
		variant: "normal"
	};
	for (let e = 0, r = Ac.length; e < r; ++e) {
		let r = t[e + 1];
		r !== void 0 && (n[Ac[e]] = typeof r == "string" ? r.trim() : r);
	}
	return isNaN(Number(n.weight)) && n.weight in jc && (n.weight = jc[n.weight]), n.families = n.family.split(/,\s?/).map((e) => e.trim().replace(/^['"]|['"]$/g, "")), n;
}, Nc = class extends xn {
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
		for (let e = 0, t = this.listenerKeys.length; e < t; ++e) Wn(this.listenerKeys[e]);
		if (this.listenerKeys.length = 0, this.map_ = e, e) {
			let t = this.target_ ?? e.getOverlayContainerStopEvent();
			this.element && t && t.appendChild(this.element), this.render !== lr && this.listenerKeys.push(W(e, is.POSTRENDER, this.render, this)), e.render();
		}
	}
	render(e) {}
	setTarget(e) {
		this.target_ = typeof e == "string" ? document.getElementById(e) : e;
	}
}, Pc = class extends Nc {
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
		this.toggleButton_ = document.createElement("button"), this.toggleButton_.setAttribute("type", "button"), this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)), this.toggleButton_.title = n, this.toggleButton_.appendChild(s), this.toggleButton_.addEventListener(K.CLICK, this.handleClick_.bind(this), !1);
		let c = t + " " + Ec + " " + Dc + (this.collapsed_ && this.collapsible_ ? " " + Oc : "") + (this.collapsible_ ? "" : " ol-uncollapsible"), l = this.element;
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
		let n = await Promise.all(this.collectSourceAttributions_(e).map((e) => cr(() => e))), r = n.length > 0;
		if (this.renderedVisible_ != r && (t.style.display = r ? "" : "none", this.renderedVisible_ = r), !En(n, this.renderedAttributions_)) {
			gr(this.ulElement_);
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
		e && (e.classList.toggle(Oc), this.collapsed_ ? ir(this.collapseLabel_, this.label_) : ir(this.label_, this.collapseLabel_), this.collapsed_ = !this.collapsed_, this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)));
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
}, Fc = class extends Nc {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			render: e.render,
			target: e.target
		});
		let t = e.className === void 0 ? "ol-rotate" : e.className, n = e.label === void 0 ? "⇧" : e.label, r = e.compassClassName === void 0 ? "ol-compass" : e.compassClassName;
		this.label_, typeof n == "string" ? (this.label_ = document.createElement("span"), this.label_.className = r, this.label_.textContent = n) : (this.label_ = n, this.label_.classList.add(r));
		let i = e.tipLabel ? e.tipLabel : "Reset rotation", a = document.createElement("button");
		a.className = t + "-reset", a.setAttribute("type", "button"), a.title = i, a.appendChild(this.label_), a.addEventListener(K.CLICK, this.handleClick_.bind(this), !1);
		let o = t + " " + Ec + " " + Dc, s = this.element;
		s.className = o, s.appendChild(a), this.callResetNorth_ = e.resetNorth ? e.resetNorth : void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.autoHide_ = e.autoHide === void 0 || e.autoHide, this.rotation_ = void 0, this.autoHide_ && this.element.classList.add(wc);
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
			easing: qn
		}) : t.setRotation(0));
	}
	render(e) {
		let t = e.frameState;
		if (!t) return;
		let n = t.viewState.rotation;
		if (n != this.rotation_) {
			let e = "rotate(" + n + "rad)", t = this.element;
			if (this.autoHide_ && t) {
				let e = t.classList.contains(wc);
				!e && n === 0 ? t.classList.add(wc) : e && n !== 0 && t.classList.remove(wc);
			}
			this.label_.style.transform = e;
		}
		this.rotation_ = n;
	}
}, Ic = class extends Nc {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			target: e.target
		});
		let t = e.className === void 0 ? "ol-zoom" : e.className, n = e.delta === void 0 ? 1 : e.delta, r = e.zoomInClassName === void 0 ? t + "-in" : e.zoomInClassName, i = e.zoomOutClassName === void 0 ? t + "-out" : e.zoomOutClassName, a = e.zoomInLabel === void 0 ? "+" : e.zoomInLabel, o = e.zoomOutLabel === void 0 ? "–" : e.zoomOutLabel, s = e.zoomInTipLabel === void 0 ? "Zoom in" : e.zoomInTipLabel, c = e.zoomOutTipLabel === void 0 ? "Zoom out" : e.zoomOutTipLabel, l = document.createElement("button");
		l.className = r, l.setAttribute("type", "button"), l.title = s, l.appendChild(typeof a == "string" ? document.createTextNode(a) : a), l.addEventListener(K.CLICK, this.handleClick_.bind(this, n), !1);
		let u = document.createElement("button");
		u.className = i, u.setAttribute("type", "button"), u.title = c, u.appendChild(typeof o == "string" ? document.createTextNode(o) : o), u.addEventListener(K.CLICK, this.handleClick_.bind(this, -n), !1);
		let d = t + " " + Ec + " " + Dc, f = this.element;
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
				easing: qn
			})) : n.setZoom(t);
		}
	}
};
// node_modules/ol/control/defaults.js
function Lc(e) {
	e ||= {};
	let t = new Qo();
	return (e.zoom === void 0 || e.zoom) && t.push(new Ic(e.zoomOptions)), (e.rotate === void 0 || e.rotate) && t.push(new Fc(e.rotateOptions)), (e.attribution === void 0 || e.attribution) && t.push(new Pc(e.attributionOptions)), t;
}
// node_modules/ol/interaction/Property.js
var Rc = { ACTIVE: "active" }, zc = class extends xn {
	constructor(e) {
		super(), this.on, this.once, this.un, e && e.handleEvent && (this.handleEvent = e.handleEvent), this.map_ = null, this.setActive(!0);
	}
	getActive() {
		return this.get(Rc.ACTIVE);
	}
	getMap() {
		return this.map_;
	}
	handleEvent(e) {
		return !0;
	}
	setActive(e) {
		this.set(Rc.ACTIVE, e);
	}
	setMap(e) {
		this.map_ = e;
	}
};
function Bc(e, t, n) {
	let r = e.getCenterInternal();
	if (r) {
		let i = [r[0] + t[0], r[1] + t[1]];
		e.animateInternal({
			duration: n === void 0 ? 250 : n,
			easing: Rn,
			center: e.getConstrainedCenter(i)
		});
	}
}
function Vc(e, t, n, r) {
	let i = e.getZoom();
	if (i === void 0) return;
	let a = e.getConstrainedZoom(i + t);
	if (a === void 0) return;
	let o = e.getResolutionForZoom(a);
	o !== void 0 && (e.getAnimating() && e.cancelAnimations(), e.animate({
		resolution: o,
		anchor: n,
		duration: r === void 0 ? 250 : r,
		easing: qn
	}));
}
// node_modules/ol/interaction/DoubleClickZoom.js
var Hc = class extends zc {
	constructor(e) {
		super(), e ||= {}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == ts.DBLCLICK) {
			let n = e.originalEvent, r = e.map, i = e.coordinate, a = n.shiftKey ? -this.delta_ : this.delta_;
			Vc(r.getView(), a, i, this.duration_), n.preventDefault(), t = !0;
		}
		return !t;
	}
};
// node_modules/ol/events/condition.js
function Uc(e) {
	let t = arguments;
	return function(e) {
		let n = !0;
		for (let r = 0, i = t.length; r < i && (n &&= t[r](e), n); ++r);
		return n;
	};
}
var Wc = function(e) {
	let t = e.originalEvent;
	return t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, Gc = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !1;
	let n = t.getRootNode(), r = e.map.getOwnerDocument().activeElement;
	return n instanceof ShadowRoot ? n.host.contains(r) : t.contains(r);
}, Kc = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !0;
	let n = t.getRootNode();
	return !(n instanceof ShadowRoot ? n.host : t).hasAttribute("tabindex") || Gc(e);
}, qc = Ln, Jc = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.button == 0 && !(jr && Mr && t.ctrlKey);
}, Yc = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && !t.shiftKey;
}, Xc = function(e) {
	let t = e.originalEvent;
	return Mr ? t.metaKey : t.ctrlKey;
}, Zc = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, Qc = function(e) {
	let t = e.originalEvent, n = t.target.tagName;
	return n !== "INPUT" && n !== "SELECT" && n !== "TEXTAREA" && !t.target.isContentEditable;
}, $c = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.pointerType == "mouse";
}, el = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.isPrimary && t.button === 0;
}, tl = class extends zc {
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
			if (e.type == ts.POINTERDRAG) this.handleDragEvent(e), e.originalEvent.preventDefault();
			else if (e.type == ts.POINTERUP) {
				let t = this.handleUpEvent(e);
				this.handlingDownUpSequence = t && this.targetPointers.length > 0;
			}
		} else if (e.type == ts.POINTERDOWN) {
			let n = this.handleDownEvent(e);
			this.handlingDownUpSequence = n, t = this.stopDown(n);
		} else e.type == ts.POINTERMOVE && this.handleMoveEvent(e);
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
function nl(e) {
	let t = e.length, n = 0, r = 0;
	for (let i = 0; i < t; i++) n += e[i].clientX, r += e[i].clientY;
	return {
		clientX: n / t,
		clientY: r / t
	};
}
// node_modules/ol/interaction/DragPan.js
var rl = class extends tl {
	constructor(e) {
		super({ stopDown: Cn }), e ||= {}, this.kinetic_ = e.kinetic, this.lastCentroid = null, this.lastPointersCount_, this.panning_ = !1;
		let t = e.condition ? e.condition : Uc(Yc, el);
		this.condition_ = e.onFocusOnly ? Uc(Kc, t) : t, this.noKinetic_ = !1;
	}
	handleDragEvent(e) {
		let t = e.map;
		this.panning_ || (this.panning_ = !0, t.getView().beginInteraction());
		let n = this.targetPointers, r = t.getEventPixel(nl(n));
		if (n.length == this.lastPointersCount_) {
			if (this.kinetic_ && this.kinetic_.update(r[0], r[1]), this.lastCentroid) {
				let t = [this.lastCentroid[0] - r[0], r[1] - this.lastCentroid[1]], n = e.map.getView(), i = n.getResolution();
				i !== void 0 && (br(t, i), mr(t, n.getRotation()), n.adjustCenterInternal(t));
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
						easing: qn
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
}, il = class extends tl {
	constructor(e) {
		e ||= {}, super({ stopDown: Cn }), this.condition_ = e.condition ? e.condition : Wc, this.lastAngle_ = void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		if (!$c(e)) return;
		let t = e.map, n = t.getView();
		if (n.getConstraints().rotation === fc) return;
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
		return !$c(e) || (e.map.getView().endInteraction(this.duration_), !1);
	}
	handleDownEvent(e) {
		return $c(e) && Jc(e) && this.condition_(e) ? (e.map.getView().beginInteraction(), this.lastAngle_ = void 0, !0) : !1;
	}
}, al = class extends yn {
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
		this.geometry_ ? this.geometry_.setCoordinates([o]) : this.geometry_ = new ac([o]);
	}
	getGeometry() {
		return this.geometry_;
	}
}, ol = {
	BOXSTART: "boxstart",
	BOXDRAG: "boxdrag",
	BOXEND: "boxend",
	BOXCANCEL: "boxcancel"
}, sl = class extends wn {
	constructor(e, t, n) {
		super(e), this.coordinate = t, this.mapBrowserEvent = n;
	}
}, cl = class extends tl {
	constructor(e) {
		super(), this.on, this.once, this.un, e ??= {}, this.box_ = new al(e.className || "ol-dragbox"), this.minArea_ = e.minArea ?? 64, e.onBoxEnd && (this.onBoxEnd = e.onBoxEnd), this.startPixel_ = null, this.condition_ = e.condition ?? Jc, this.boxEndCondition_ = e.boxEndCondition ?? this.defaultBoxEndCondition;
	}
	defaultBoxEndCondition(e, t, n) {
		let r = n[0] - t[0], i = n[1] - t[1];
		return r * r + i * i >= this.minArea_;
	}
	getGeometry() {
		return this.box_.getGeometry();
	}
	handleDragEvent(e) {
		this.startPixel_ && (this.box_.setPixels(this.startPixel_, e.pixel), this.dispatchEvent(new sl(ol.BOXDRAG, e.coordinate, e)));
	}
	handleUpEvent(e) {
		if (!this.startPixel_) return !1;
		let t = this.boxEndCondition_(e, this.startPixel_, e.pixel);
		return t && this.onBoxEnd(e), this.dispatchEvent(new sl(t ? ol.BOXEND : ol.BOXCANCEL, e.coordinate, e)), this.box_.setMap(null), this.startPixel_ = null, !1;
	}
	handleDownEvent(e) {
		return this.condition_(e) ? (this.startPixel_ = e.pixel, this.box_.setMap(e.map), this.box_.setPixels(this.startPixel_, this.startPixel_), this.dispatchEvent(new sl(ol.BOXSTART, e.coordinate, e)), !0) : !1;
	}
	onBoxEnd(e) {}
	setActive(e) {
		e || (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new sl(ol.BOXCANCEL, this.startPixel_, null)), null)), super.setActive(e);
	}
	setMap(e) {
		this.getMap() && (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new sl(ol.BOXCANCEL, this.startPixel_, null)), null)), super.setMap(e);
	}
}, ll = class extends cl {
	constructor(e) {
		e ||= {};
		let t = e.condition ? e.condition : Zc;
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
			easing: qn
		});
	}
}, ul = {
	LEFT: "ArrowLeft",
	UP: "ArrowUp",
	RIGHT: "ArrowRight",
	DOWN: "ArrowDown"
}, dl = class extends zc {
	constructor(e) {
		super(), e ||= {}, this.defaultCondition_ = function(e) {
			return Yc(e) && Qc(e);
		}, this.condition_ = e.condition === void 0 ? this.defaultCondition_ : e.condition, this.duration_ = e.duration === void 0 ? 100 : e.duration, this.pixelDelta_ = e.pixelDelta === void 0 ? 128 : e.pixelDelta;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == K.KEYDOWN) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r == ul.DOWN || r == ul.LEFT || r == ul.RIGHT || r == ul.UP)) {
				let i = e.map.getView(), a = i.getResolution();
				if (a === void 0) return !0;
				let o = a * this.pixelDelta_, s = 0, c = 0;
				r == ul.DOWN ? c = -o : r == ul.LEFT ? s = -o : r == ul.RIGHT ? s = o : c = o;
				let l = [s, c];
				mr(l, i.getRotation()), Bc(i, l, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, fl = class extends zc {
	constructor(e) {
		super(), e ||= {}, this.condition_ = e.condition ? e.condition : function(e) {
			return !Xc(e) && Qc(e);
		}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 100 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == K.KEYDOWN || e.type == K.KEYPRESS) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r === "+" || r === "-")) {
				let i = e.map, a = r === "+" ? this.delta_ : -this.delta_;
				Vc(i.getView(), a, void 0, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, pl = 40, ml = 300, hl = 3, gl = class extends zc {
	constructor(e) {
		e ||= {}, super(e), this.totalDelta_ = 0, this.lastDelta_ = 0, this.maxDelta_ = e.maxDelta === void 0 ? 1 : e.maxDelta, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.timeout_ = e.timeout === void 0 ? 80 : e.timeout, this.useAnchor_ = e.useAnchor === void 0 || e.useAnchor, this.constrainResolution_ = e.constrainResolution !== void 0 && e.constrainResolution;
		let t = e.condition ? e.condition : qc;
		this.condition_ = e.onFocusOnly ? Uc(Kc, t) : t, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_, this.mode_ = void 0, this.trackpadEventGap_ = 400, this.trackpadTimeoutId_, this.deltaPerZoom_ = 300;
	}
	endInteraction_() {
		this.trackpadTimeoutId_ = void 0;
		let e = this.getMap();
		if (!e) return;
		let t = e.getView(), n = this.lastDelta_ ? this.lastDelta_ > 0 ? 1 : -1 : 0;
		t.endInteraction(this.constrainResolution_ || t.getConstrainResolution() ? 100 : void 0, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0);
	}
	handleEvent(e) {
		if (!this.condition_(e) || e.type !== K.WHEEL) return !0;
		let t = e.map, n = e.originalEvent;
		n.preventDefault();
		let r = n.ctrlKey && !e.ctrlKey;
		this.useAnchor_ && (this.lastAnchor_ = e.pixel);
		let i = n.deltaY;
		switch (n.deltaMode) {
			case WheelEvent.DOM_DELTA_LINE:
				i *= pl;
				break;
			case WheelEvent.DOM_DELTA_PAGE: i *= ml;
		}
		if (i === 0) return !1;
		this.lastDelta_ = i;
		let a = Date.now();
		this.startTime_ === void 0 && (this.startTime_ = a), (!this.mode_ || a - this.startTime_ > this.trackpadEventGap_) && (this.mode_ = Math.abs(i) < 4 ? "trackpad" : "wheel");
		let o = t.getView();
		if (this.mode_ === "trackpad") return this.trackpadTimeoutId_ ? clearTimeout(this.trackpadTimeoutId_) : (o.getAnimating() && o.cancelAnimations(), o.beginInteraction()), this.trackpadTimeoutId_ = setTimeout(this.endInteraction_.bind(this), this.timeout_), r && (i *= hl), o.adjustZoom(-i / this.deltaPerZoom_, this.lastAnchor_ ? t.getCoordinateFromPixel(this.lastAnchor_) : void 0), this.startTime_ = a, !1;
		this.totalDelta_ += i;
		let s = Math.max(this.timeout_ - (a - this.startTime_), 0);
		return clearTimeout(this.timeoutId_), this.timeoutId_ = setTimeout(this.handleWheelZoom_.bind(this, t), s), !1;
	}
	handleWheelZoom_(e) {
		let t = e.getView();
		t.getAnimating() && t.cancelAnimations();
		let n = -Sr(this.totalDelta_, -this.maxDelta_ * this.deltaPerZoom_, this.maxDelta_ * this.deltaPerZoom_) / this.deltaPerZoom_;
		(t.getConstrainResolution() || this.constrainResolution_) && (n = n ? n > 0 ? 1 : -1 : 0), Vc(t, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0, this.duration_), this.mode_ = void 0, this.totalDelta_ = 0, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_ = void 0;
	}
	setMouseAnchor(e) {
		this.useAnchor_ = e, e || (this.lastAnchor_ = null);
	}
}, _l = class extends tl {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= Cn, super(t), this.anchor_ = null, this.lastAngle_ = void 0, this.rotating_ = !1, this.rotationDelta_ = 0, this.threshold_ = e.threshold === void 0 ? .3 : e.threshold, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		let t = 0, n = this.targetPointers[0], r = this.targetPointers[1], i = Math.atan2(r.clientY - n.clientY, r.clientX - n.clientX);
		if (this.lastAngle_ !== void 0) {
			let e = i - this.lastAngle_;
			this.rotationDelta_ += e, !this.rotating_ && Math.abs(this.rotationDelta_) > this.threshold_ && (this.rotating_ = !0), t = e;
		}
		this.lastAngle_ = i;
		let a = e.map, o = a.getView();
		o.getConstraints().rotation !== fc && (this.anchor_ = a.getCoordinateFromPixelInternal(a.getEventPixel(nl(this.targetPointers))) ?? null, this.rotating_ && (a.render(), o.adjustRotationInternal(t, this.anchor_ ?? void 0)));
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
}, vl = class extends tl {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= Cn, super(t), this.anchor_ = null, this.duration_ = e.duration === void 0 ? 400 : e.duration, this.lastDistance_ = void 0, this.lastScaleDelta_ = 1;
	}
	handleDragEvent(e) {
		let t = 1, n = this.targetPointers[0], r = this.targetPointers[1], i = n.clientX - r.clientX, a = n.clientY - r.clientY, o = Math.sqrt(i * i + a * a);
		this.lastDistance_ !== void 0 && (t = this.lastDistance_ / o), this.lastDistance_ = o;
		let s = e.map, c = s.getView();
		t != 1 && (this.lastScaleDelta_ = t), this.anchor_ = s.getCoordinateFromPixelInternal(s.getEventPixel(nl(this.targetPointers))) ?? null, s.render(), c.adjustResolutionInternal(t, this.anchor_ ?? void 0);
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
function yl(e) {
	e ||= {};
	let t = new Qo(), n = new Jo(-.005, .05, 100);
	return (e.altShiftDragRotate === void 0 || e.altShiftDragRotate) && t.push(new il()), (e.doubleClickZoom === void 0 || e.doubleClickZoom) && t.push(new Hc({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	})), (e.dragPan === void 0 || e.dragPan) && t.push(new rl({
		onFocusOnly: e.onFocusOnly,
		kinetic: n
	})), (e.pinchRotate === void 0 || e.pinchRotate) && t.push(new _l()), (e.pinchZoom === void 0 || e.pinchZoom) && t.push(new vl({ duration: e.zoomDuration })), (e.keyboard === void 0 || e.keyboard) && (t.push(new dl()), t.push(new fl({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	}))), (e.mouseWheelZoom === void 0 || e.mouseWheelZoom) && t.push(new gl({
		onFocusOnly: e.onFocusOnly,
		duration: e.zoomDuration
	})), (e.shiftDragZoom === void 0 || e.shiftDragZoom) && t.push(new ll({ duration: e.zoomDuration })), t;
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
}, bl = class extends xn {
	constructor(e) {
		super(), this.on, this.once, this.un, this.background_ = e.background;
		let t = Object.assign({}, e);
		typeof e.properties == "object" && (delete t.properties, Object.assign(t, e.properties)), t[q.OPACITY] = e.opacity === void 0 ? 1 : e.opacity, rr(typeof t[q.OPACITY] == "number", "Layer opacity must be a number"), t[q.VISIBLE] = e.visible === void 0 || e.visible, t[q.Z_INDEX] = e.zIndex, t[q.MAX_RESOLUTION] = e.maxResolution === void 0 ? Infinity : e.maxResolution, t[q.MIN_RESOLUTION] = e.minResolution === void 0 ? 0 : e.minResolution, t[q.MIN_ZOOM] = e.minZoom === void 0 ? -Infinity : e.minZoom, t[q.MAX_ZOOM] = e.maxZoom === void 0 ? Infinity : e.maxZoom, this.className_ = t.className === void 0 ? "ol-layer" : t.className, delete t.className, this.setProperties(t), this.state_ = null;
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
		return t.opacity = Sr(Math.round(this.getOpacity() * 100) / 100, 0, 1), t.visible = this.getVisible(), t.extent = this.getExtent(), t.zIndex = n === void 0 && !t.managed ? Infinity : n, t.maxResolution = this.getMaxResolution(), t.minResolution = Math.max(this.getMinResolution(), 0), t.minZoom = this.getMinZoom(), t.maxZoom = this.getMaxZoom(), this.state_ = t, t;
	}
	getLayersArray(e) {
		return Ur();
	}
	getLayerStatesArray(e) {
		return Ur();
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
		return Ur();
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
		rr(typeof e == "number", "Layer opacity must be a number"), this.set(q.OPACITY, e);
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
}, xl = {
	ADDLAYER: "addlayer",
	REMOVELAYER: "removelayer"
}, Sl = class extends wn {
	constructor(e, t) {
		super(e), this.layer = t;
	}
}, Cl = { LAYERS: "layers" }, wl = class e extends bl {
	constructor(e) {
		e ||= {};
		let t = Object.assign({}, e);
		delete t.layers;
		let n = e.layers;
		super(t), this.on, this.once, this.un, this.layersListenerKeys_ = [], this.listenerKeys_ = {}, this.addChangeListener(Cl.LAYERS, this.handleLayersChanged_), n ? Array.isArray(n) ? n = new Qo(n.slice(), { unique: !0 }) : rr(typeof n.getArray == "function", "Expected `layers` to be an array or a `Collection`") : n = new Qo(void 0, { unique: !0 }), this.setLayers(n);
	}
	handleLayerChange_() {
		this.changed();
	}
	handleLayersChanged_() {
		this.layersListenerKeys_.forEach(Wn), this.layersListenerKeys_.length = 0;
		let e = this.getLayers();
		this.layersListenerKeys_.push(W(e, Yo.ADD, this.handleLayersAdd_, this), W(e, Yo.REMOVE, this.handleLayersRemove_, this));
		for (let e in this.listenerKeys_) this.listenerKeys_[e].forEach(Wn);
		Kn(this.listenerKeys_);
		let t = e.getArray();
		for (let e = 0, n = t.length; e < n; e++) {
			let n = t[e];
			this.registerLayerListeners_(n), this.dispatchEvent(new Sl(xl.ADDLAYER, n));
		}
		this.changed();
	}
	registerLayerListeners_(t) {
		let n = [W(t, Nn.PROPERTYCHANGE, this.handleLayerChange_, this), W(t, K.CHANGE, this.handleLayerChange_, this)];
		t instanceof e && n.push(W(t, xl.ADDLAYER, this.handleLayerGroupAdd_, this), W(t, xl.REMOVELAYER, this.handleLayerGroupRemove_, this)), this.listenerKeys_[Rr(t)] = n;
	}
	handleLayerGroupAdd_(e) {
		this.dispatchEvent(new Sl(xl.ADDLAYER, e.layer));
	}
	handleLayerGroupRemove_(e) {
		this.dispatchEvent(new Sl(xl.REMOVELAYER, e.layer));
	}
	handleLayersAdd_(e) {
		let t = e.element;
		this.registerLayerListeners_(t), this.dispatchEvent(new Sl(xl.ADDLAYER, t)), this.changed();
	}
	handleLayersRemove_(e) {
		let t = e.element, n = Rr(t);
		this.listenerKeys_[n].forEach(Wn), delete this.listenerKeys_[n], this.dispatchEvent(new Sl(xl.REMOVELAYER, t)), this.changed();
	}
	getLayers() {
		return this.get(Cl.LAYERS);
	}
	setLayers(e) {
		let t = this.getLayers();
		if (t) {
			let e = t.getArray();
			for (let t = 0, n = e.length; t < n; ++t) this.dispatchEvent(new Sl(xl.REMOVELAYER, e[t]));
		}
		this.set(Cl.LAYERS, e);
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
			n.opacity *= r.opacity, n.visible = n.visible && r.visible, n.maxResolution = Math.min(n.maxResolution, r.maxResolution), n.minResolution = Math.max(n.minResolution, r.minResolution), n.minZoom = Math.max(n.minZoom, r.minZoom), n.maxZoom = Math.min(n.maxZoom, r.maxZoom), r.extent !== void 0 && (n.extent = n.extent === void 0 ? r.extent : Hr(n.extent, r.extent)), n.zIndex === void 0 && (n.zIndex = i);
		}
		return t;
	}
	getSourceState() {
		return "ready";
	}
}, Tl = {
	PRERENDER: "prerender",
	POSTRENDER: "postrender",
	PRECOMPOSE: "precompose",
	POSTCOMPOSE: "postcompose",
	RENDERCOMPLETE: "rendercomplete"
}, El = class extends bl {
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
		this.sourceChangeKey_ &&= (Wn(this.sourceChangeKey_), null), this.sourceReady_ = !1;
		let e = this.getSource();
		e && (this.sourceChangeKey_ = W(e, K.CHANGE, this.handleSourceChange_, this), e.getState() === "ready" && (this.sourceReady_ = !0, setTimeout(() => {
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
		!e && n && (e = n.getView()), t = e instanceof _c ? {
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
		return Dl(i, r.viewState) && (!a || Vr(a, r.extent));
	}
	getAttributions(e) {
		if (!this.isVisible(e)) return [];
		let t = this.getSource()?.getAttributions();
		if (!t) return [];
		let n = t(e instanceof _c ? e.getViewStateAndExtent() : e);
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
		this.mapPrecomposeKey_ &&= (Wn(this.mapPrecomposeKey_), null), e || this.changed(), this.mapRenderKey_ &&= (Wn(this.mapRenderKey_), null), e && (this.mapPrecomposeKey_ = W(e, Tl.PRECOMPOSE, this.handlePrecompose_, this), this.mapRenderKey_ = W(this, K.CHANGE, e.render, e), this.changed());
	}
	handlePrecompose_(e) {
		let t = e.frameState?.layerStatesArray;
		if (!t) return;
		let n = this.getLayerState(!1);
		rr(!t.some((e) => e.layer === n.layer), "A layer can only be added to the map once. Use either `layer.setMap()` or `map.addLayer()`, not both."), t.push(n);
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
function Dl(e, t) {
	if (!e.visible) return !1;
	let n = t.resolution;
	if (n < e.minResolution || n >= e.maxResolution) return !1;
	let r = t.zoom;
	return r > e.minZoom && r <= e.maxZoom;
}
// node_modules/quickselect/index.js
function Ol(e, t, n = 0, r = e.length - 1, i = Al) {
	for (; r > n;) {
		if (r - n > 600) {
			let a = r - n + 1, o = t - n + 1, s = Math.log(a), c = .5 * Math.exp(2 * s / 3), l = .5 * Math.sqrt(s * c * (a - c) / a) * (o - a / 2 < 0 ? -1 : 1);
			Ol(e, t, Math.max(n, Math.floor(t - o * c / a + l)), Math.min(r, Math.floor(t + (a - o) * c / a + l)), i);
		}
		let a = e[t], o = n, s = r;
		for (kl(e, n, t), i(e[r], a) > 0 && kl(e, n, r); o < s;) {
			for (kl(e, o, s), o++, s--; i(e[o], a) < 0;) o++;
			for (; i(e[s], a) > 0;) s--;
		}
		i(e[n], a) === 0 ? kl(e, n, s) : (s++, kl(e, s, r)), s <= t && (n = s + 1), t <= s && (r = s - 1);
	}
}
function kl(e, t, n) {
	let r = e[t];
	e[t] = e[n], e[n] = r;
}
function Al(e, t) {
	return e < t ? -1 : +(e > t);
}
// node_modules/rbush/index.js
var jl = class {
	constructor(e = 9) {
		this._maxEntries = Math.max(4, e), this._minEntries = Math.max(2, Math.ceil(this._maxEntries * .4)), this.clear();
	}
	all() {
		return this._all(this.data, []);
	}
	search(e) {
		let t = this.data, n = [];
		if (!Ul(e, t)) return n;
		let r = this.toBBox, i = [];
		for (; t;) {
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = t.leaf ? r(o) : o;
				Ul(e, s) && (t.leaf ? n.push(o) : Hl(e, s) ? this._all(o, n) : i.push(o));
			}
			t = i.pop();
		}
		return n;
	}
	collides(e) {
		let t = this.data;
		if (!Ul(e, t)) return !1;
		let n = [];
		for (; t;) {
			for (let r = 0; r < t.children.length; r++) {
				let i = t.children[r], a = t.leaf ? this.toBBox(i) : i;
				if (Ul(e, a)) {
					if (t.leaf || Hl(e, a)) return !0;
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
		return this.data = Wl([]), this;
	}
	remove(e, t) {
		if (!e) return this;
		let n = this.data, r = this.toBBox(e), i = [], a = [], o, s, c;
		for (; n || i.length;) {
			if (n || (n = i.pop(), s = i[i.length - 1], o = a.pop(), c = !0), n.leaf) {
				let r = Ml(e, n.children, t);
				if (r !== -1) return n.children.splice(r, 1), i.push(n), this._condense(i), this;
			}
			!c && !n.leaf && Hl(n, r) ? (i.push(n), a.push(o), o = 0, s = n, n = n.children[0]) : s ? (o++, n = s.children[o], c = !1) : n = null;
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
		if (i <= a) return o = Wl(e.slice(t, n + 1)), Nl(o, this.toBBox), o;
		r || (r = Math.ceil(Math.log(i) / Math.log(a)), a = Math.ceil(i / a ** (r - 1))), o = Wl([]), o.leaf = !1, o.height = r;
		let s = Math.ceil(i / a), c = s * Math.ceil(Math.sqrt(a));
		Gl(e, t, n, c, this.compareMinX);
		for (let i = t; i <= n; i += c) {
			let t = Math.min(i + c - 1, n);
			Gl(e, i, t, s, this.compareMinY);
			for (let n = i; n <= t; n += s) {
				let i = Math.min(n + s - 1, t);
				o.children.push(this._build(e, n, i, r - 1));
			}
		}
		return Nl(o, this.toBBox), o;
	}
	_chooseSubtree(e, t, n, r) {
		for (; r.push(t), !(t.leaf || r.length - 1 === n);) {
			let n = Infinity, r = Infinity, i;
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = Rl(o), c = Bl(e, o) - s;
				c < r ? (r = c, n = s < n ? s : n, i = o) : c === r && s < n && (n = s, i = o);
			}
			t = i || t.children[0];
		}
		return t;
	}
	_insert(e, t, n) {
		let r = n ? e : this.toBBox(e), i = [], a = this._chooseSubtree(r, this.data, t, i);
		for (a.children.push(e), Fl(a, r); t >= 0 && i[t].children.length > this._maxEntries;) this._split(i, t), t--;
		this._adjustParentBBoxes(r, i, t);
	}
	_split(e, t) {
		let n = e[t], r = n.children.length, i = this._minEntries;
		this._chooseSplitAxis(n, i, r);
		let a = this._chooseSplitIndex(n, i, r), o = Wl(n.children.splice(a, n.children.length - a));
		o.height = n.height, o.leaf = n.leaf, Nl(n, this.toBBox), Nl(o, this.toBBox), t ? e[t - 1].children.push(o) : this._splitRoot(n, o);
	}
	_splitRoot(e, t) {
		this.data = Wl([e, t]), this.data.height = e.height + 1, this.data.leaf = !1, Nl(this.data, this.toBBox);
	}
	_chooseSplitIndex(e, t, n) {
		let r, i = Infinity, a = Infinity;
		for (let o = t; o <= n - t; o++) {
			let t = Pl(e, 0, o, this.toBBox), s = Pl(e, o, n, this.toBBox), c = Vl(t, s), l = Rl(t) + Rl(s);
			c < i ? (i = c, r = o, a = l < a ? l : a) : c === i && l < a && (a = l, r = o);
		}
		return r || n - t;
	}
	_chooseSplitAxis(e, t, n) {
		let r = e.leaf ? this.compareMinX : Il, i = e.leaf ? this.compareMinY : Ll;
		this._allDistMargin(e, t, n, r) < this._allDistMargin(e, t, n, i) && e.children.sort(r);
	}
	_allDistMargin(e, t, n, r) {
		e.children.sort(r);
		let i = this.toBBox, a = Pl(e, 0, t, i), o = Pl(e, n - t, n, i), s = zl(a) + zl(o);
		for (let r = t; r < n - t; r++) {
			let t = e.children[r];
			Fl(a, e.leaf ? i(t) : t), s += zl(a);
		}
		for (let r = n - t - 1; r >= t; r--) {
			let t = e.children[r];
			Fl(o, e.leaf ? i(t) : t), s += zl(o);
		}
		return s;
	}
	_adjustParentBBoxes(e, t, n) {
		for (let r = n; r >= 0; r--) Fl(t[r], e);
	}
	_condense(e) {
		for (let t = e.length - 1, n; t >= 0; t--) e[t].children.length === 0 ? t > 0 ? (n = e[t - 1].children, n.splice(n.indexOf(e[t]), 1)) : this.clear() : Nl(e[t], this.toBBox);
	}
};
function Ml(e, t, n) {
	if (!n) return t.indexOf(e);
	for (let r = 0; r < t.length; r++) if (n(e, t[r])) return r;
	return -1;
}
function Nl(e, t) {
	Pl(e, 0, e.children.length, t, e);
}
function Pl(e, t, n, r, i) {
	i ||= Wl(null), i.minX = Infinity, i.minY = Infinity, i.maxX = -Infinity, i.maxY = -Infinity;
	for (let a = t; a < n; a++) {
		let t = e.children[a];
		Fl(i, e.leaf ? r(t) : t);
	}
	return i;
}
function Fl(e, t) {
	return e.minX = Math.min(e.minX, t.minX), e.minY = Math.min(e.minY, t.minY), e.maxX = Math.max(e.maxX, t.maxX), e.maxY = Math.max(e.maxY, t.maxY), e;
}
function Il(e, t) {
	return e.minX - t.minX;
}
function Ll(e, t) {
	return e.minY - t.minY;
}
function Rl(e) {
	return (e.maxX - e.minX) * (e.maxY - e.minY);
}
function zl(e) {
	return e.maxX - e.minX + (e.maxY - e.minY);
}
function Bl(e, t) {
	return (Math.max(t.maxX, e.maxX) - Math.min(t.minX, e.minX)) * (Math.max(t.maxY, e.maxY) - Math.min(t.minY, e.minY));
}
function Vl(e, t) {
	let n = Math.max(e.minX, t.minX), r = Math.max(e.minY, t.minY), i = Math.min(e.maxX, t.maxX), a = Math.min(e.maxY, t.maxY);
	return Math.max(0, i - n) * Math.max(0, a - r);
}
function Hl(e, t) {
	return e.minX <= t.minX && e.minY <= t.minY && t.maxX <= e.maxX && t.maxY <= e.maxY;
}
function Ul(e, t) {
	return t.minX <= e.maxX && t.minY <= e.maxY && t.maxX >= e.minX && t.maxY >= e.minY;
}
function Wl(e) {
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
function Gl(e, t, n, r, i) {
	let a = [t, n];
	for (; a.length;) {
		if (n = a.pop(), t = a.pop(), n - t <= r) continue;
		let o = t + Math.ceil((n - t) / r / 2) * r;
		Ol(e, o, t, n, i), a.push(t, o, o, n);
	}
}
// node_modules/ol/color.js
var Kl = [
	NaN,
	NaN,
	NaN,
	0
], ql;
function Jl() {
	return ql ||= hr(1, 1, void 0, {
		willReadFrequently: !0,
		desynchronized: !0
	}), ql;
}
var Yl = /^rgba?\(\s*(\d+%?)\s+(\d+%?)\s+(\d+%?)(?:\s*\/\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, Xl = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, Zl = /^rgba?\(\s*(\d+%)\s*,\s*(\d+%)\s*,\s*(\d+%)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, Ql = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
function $l(e, t) {
	return e.endsWith("%") ? Number(e.substring(0, e.length - 1)) / t : Number(e);
}
function eu(e) {
	throw Error("failed to parse \"" + e + "\" as color");
}
function tu(e) {
	if (e.toLowerCase().startsWith("rgb")) {
		let t = e.match(Xl) || e.match(Yl) || e.match(Zl);
		if (t) {
			let e = t[4], n = 100 / 255;
			return [
				Sr($l(t[1], n) + .5 | 0, 0, 255),
				Sr($l(t[2], n) + .5 | 0, 0, 255),
				Sr($l(t[3], n) + .5 | 0, 0, 255),
				e === void 0 ? 1 : Sr($l(e, 100), 0, 1)
			];
		}
		eu(e);
	}
	if (e.startsWith("#")) {
		if (Ql.test(e)) {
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
		eu(e);
	}
	let t = Jl();
	t.fillStyle = "#abcdef";
	let n = t.fillStyle;
	t.fillStyle = e, t.fillStyle === n && (t.fillStyle = "#fedcba", n = t.fillStyle, t.fillStyle = e, t.fillStyle === n && eu(e));
	let r = t.fillStyle;
	if (r.startsWith("#") || r.startsWith("rgba")) return tu(r);
	t.clearRect(0, 0, 1, 1), t.fillRect(0, 0, 1, 1);
	let i = Array.from(t.getImageData(0, 0, 1, 1).data);
	return i[3] = pr(i[3] / 255, 3), i;
}
function nu(e) {
	return typeof e == "string" ? e : hu(e);
}
var ru = 1024, iu = {}, au = 0;
function ou(e) {
	if (e.length === 4) return e;
	let t = e.slice();
	return t[3] = 1, t;
}
function su(e) {
	return e > .0031308 ? e ** (1 / 2.4) * 269.025 - 14.025 : e * 3294.6;
}
function cu(e) {
	return e > .2068965 ? e ** 3 : (e - 4 / 29) * (108 / 841);
}
function lu(e) {
	return e > 10.314724 ? ((e + 14.025) / 269.025) ** 2.4 : e / 3294.6;
}
function uu(e) {
	return e > .0088564 ? e ** (1 / 3) : e / (108 / 841) + 4 / 29;
}
function du(e) {
	let t = lu(e[0]), n = lu(e[1]), r = lu(e[2]), i = uu(t * .222488403 + n * .716873169 + r * .06060791), a = 500 * (uu(t * .452247074 + n * .399439023 + r * .148375274) - i), o = 200 * (i - uu(t * .016863605 + n * .117638439 + r * .865350722)), s = 180 / Math.PI * Math.atan2(o, a);
	return [
		116 * i - 16,
		Math.sqrt(a * a + o * o),
		s < 0 ? s + 360 : s,
		e[3]
	];
}
function fu(e) {
	let t = (e[0] + 16) / 116, n = e[1], r = e[2] * Math.PI / 180, i = cu(t), a = cu(t + n / 500 * Math.cos(r)), o = cu(t - n / 200 * Math.sin(r)), s = su(a * 3.021973625 - i * 1.617392459 - o * .404875592), c = su(a * -.943766287 + i * 1.916279586 + o * .027607165), l = su(a * .069407491 - i * .22898585 + o * 1.159737864);
	return [
		Sr(s + .5 | 0, 0, 255),
		Sr(c + .5 | 0, 0, 255),
		Sr(l + .5 | 0, 0, 255),
		e[3]
	];
}
function pu(e) {
	if (e === "none") return Kl;
	if (iu.hasOwnProperty(e)) return iu[e];
	if (au >= ru) {
		let e = 0;
		for (let t in iu) e++ & 3 || (delete iu[t], --au);
	}
	let t = tu(e);
	t.length !== 4 && eu(e);
	for (let n of t) isNaN(n) && eu(e);
	return iu[e] = t, ++au, t;
}
function mu(e) {
	return Array.isArray(e) ? e : pu(e);
}
function hu(e) {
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
var gu = 0, _u = 1 << gu++, J = 1 << gu++, vu = 1 << gu++, yu = 1 << gu++, bu = 1 << gu++, xu = 1 << gu++, Su = 2 ** gu - 1, Cu = {
	[_u]: "boolean",
	[J]: "number",
	[vu]: "string",
	[yu]: "color",
	[bu]: "number[]",
	[xu]: "size"
}, wu = Object.keys(Cu).map(Number).sort(Fn);
function Tu(e) {
	return e in Cu;
}
function Eu(e) {
	let t = [];
	for (let n of wu) Du(e, n) && t.push(Cu[n]);
	return t.length === 0 ? "untyped" : t.length < 3 ? t.join(" or ") : t.slice(0, -1).join(", ") + ", or " + t[t.length - 1];
}
function Du(e, t) {
	return (e & t) === t;
}
function Ou(e, t) {
	return !!(e & t);
}
function ku(e, t) {
	return e === t;
}
function Au(e) {
	return e instanceof Error ? e.message : String(e);
}
var ju = class {
	constructor(e, t) {
		if (!Tu(e)) throw Error(`literal expressions must have a specific type, got ${Eu(e)}`);
		this.type = e, this.value = t;
	}
}, Mu = class {
	constructor(e, t, ...n) {
		this.type = e, this.operator = t, this.args = n;
	}
};
function Nu(e) {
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
function Pu(e, t, n) {
	switch (typeof e) {
		case "boolean":
			if (ku(t, vu)) return new ju(vu, e ? "true" : "false");
			if (!Du(t, _u)) throw Error(`got a boolean, but expected ${Eu(t)}`);
			return new ju(_u, e);
		case "number":
			if (ku(t, xu)) return new ju(xu, Xn(e));
			if (ku(t, _u)) return new ju(_u, !!e);
			if (ku(t, vu)) return new ju(vu, e.toString());
			if (!Du(t, J)) throw Error(`got a number, but expected ${Eu(t)}`);
			return new ju(J, e);
		case "string":
			if (ku(t, yu)) return new ju(yu, pu(e));
			if (ku(t, _u)) return new ju(_u, !!e);
			if (!Du(t, vu)) throw Error(`got a string, but expected ${Eu(t)}`);
			return new ju(vu, e);
	}
	if (!Array.isArray(e)) throw Error("expression must be an array or a primitive value");
	if (e.length === 0) throw Error("empty expression");
	if (typeof e[0] == "string") return $u(e, t, n);
	for (let t of e) if (typeof t != "number") throw Error("expected an array of numbers");
	if (ku(t, xu)) {
		if (e.length !== 2) throw Error(`expected an array of two values for a size, got ${e.length}`);
		return new ju(xu, e);
	}
	if (ku(t, yu)) {
		if (e.length === 3) return new ju(yu, [...e, 1]);
		if (e.length === 4) return new ju(yu, e);
		throw Error(`expected an array of 3 or 4 values for a color, got ${e.length}`);
	}
	if (!Du(t, bu)) throw Error(`got an array of numbers, but expected ${Eu(t)}`);
	return new ju(bu, e);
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
}, Fu = {
	[Y.Get]: Q(X(1, Infinity), Iu),
	[Y.Var]: Lu(),
	[Y.Has]: Q(X(1, Infinity), Iu),
	[Y.Id]: Q(Ru, Hu),
	[Y.Concat]: Q(X(2, Infinity), Z(vu)),
	[Y.GeometryType]: Q(zu, Hu),
	[Y.LineMetric]: Q(Bu, Hu),
	[Y.Resolution]: Q(Vu, Hu),
	[Y.Zoom]: Q(Vu, Hu),
	[Y.Time]: Q(Vu, Hu),
	[Y.Any]: Q(X(2, Infinity), Z(_u)),
	[Y.All]: Q(X(2, Infinity), Z(_u)),
	[Y.Not]: Q(X(1, 1), Z(_u)),
	[Y.Equal]: Q(X(2, 2), Wu()),
	[Y.NotEqual]: Q(X(2, 2), Wu()),
	[Y.GreaterThan]: Q(X(2, 2), Z(J)),
	[Y.GreaterThanOrEqualTo]: Q(X(2, 2), Z(J)),
	[Y.LessThan]: Q(X(2, 2), Z(J)),
	[Y.LessThanOrEqualTo]: Q(X(2, 2), Z(J)),
	[Y.Multiply]: Q(X(2, Infinity), Uu),
	[Y.Coalesce]: Q(X(2, Infinity), Uu),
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
	[Y.Match]: Q(X(4, Infinity), Ku, qu),
	[Y.Between]: Q(X(3, 3), Z(J)),
	[Y.Interpolate]: Q(X(6, Infinity), Ku, Yu),
	[Y.InterpolateHcl]: Q(X(6, Infinity), Ku, Ju, Yu),
	[Y.Case]: Q(X(3, Infinity), Gu, Xu),
	[Y.In]: Q(X(2, 2), Zu),
	[Y.Number]: Q(X(1, Infinity), Z(Su)),
	[Y.String]: Q(X(1, Infinity), Z(Su)),
	[Y.Array]: Q(X(1, Infinity), Z(J)),
	[Y.Color]: Q(X(1, 4), Z(J)),
	[Y.Band]: Q(X(1, 3), Z(J)),
	[Y.Palette]: Q(X(2, 2), Qu),
	[Y.ToString]: Q(X(1, 1), Z(_u | J | vu | yu))
};
function Iu(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = e[a + 1];
		switch (typeof r) {
			case "number":
				i[a] = new ju(J, r);
				break;
			case "string":
				i[a] = new ju(vu, r);
				break;
			default: throw Error(`expected a string key or numeric array index for a get operation, got ${r}`);
		}
		a === 0 && n.properties.set(String(r), t);
	}
	return i;
}
function Lu() {
	return function(e, t, n) {
		let r = e[1];
		if (typeof r != "string") throw Error("expected a string argument for var operation");
		let i = t, a = n.inputVariables?.[r];
		if (a !== void 0) {
			let e = Pu(a, Su, n);
			if (!(e instanceof ju)) throw Error(`style variables should only be literal values (no expressions!), variable name: ${r}`);
			let o = e.type;
			if (typeof a == "string" && Ou(i, yu) && !Ou(i, vu) ? o = yu : Array.isArray(a) && a.length === 2 && Ou(i, xu) && !Ou(i, bu) && (o = xu), i &= o, i === 0) throw Error(`the type expected from the var operator (${Eu(t)}) did not have any overlap with the type of the corresponding style variables (${Eu(o)}), variable name: ${r}`);
		}
		if (n.variables.has(r)) {
			let e = n.variables.get(r);
			if (i &= e, i === 0) throw Error(`a new type expected from the var operator (${Eu(t)}) did not have any overlap with the previous type expected for it (${Eu(e)}), variable name: ${r}`);
		}
		return n.variables.set(r, i), new Mu(i, "var", new ju(vu, r));
	};
}
function Ru(e, t, n) {
	n.featureId = !0;
}
function zu(e, t, n) {
	n.geometryType = !0;
}
function Bu(e, t, n) {
	n.mCoordinate = !0;
}
function Vu(e, t, n) {
	n.mapState = !0;
}
function Hu(e, t, n) {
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
function Uu(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = Pu(e[a + 1], t, n);
		i[a] = r;
	}
	return i;
}
function Z(e) {
	return function(t, n, r) {
		let i = t.length - 1, a = Array(i);
		for (let n = 0; n < i; ++n) {
			let i = Pu(t[n + 1], e, r);
			a[n] = i;
		}
		return a;
	};
}
function Wu() {
	return function(e, t, n) {
		let r = e[0], i = e.length - 1, a = Array(i), o = Su;
		for (let t = 0; t < i; ++t) {
			let r = Pu(e[t + 1], o, n);
			o &= r.type;
		}
		if (o === 0) throw Error(`no common type was found among the arguments of ${r}`);
		for (let t = 0; t < i; ++t) {
			let r = Pu(e[t + 1], o, n);
			a[t] = r;
		}
		return a;
	};
}
function Gu(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 0) throw Error(`expected an odd number of arguments for ${r}, got ${i} instead`);
}
function Ku(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 1) throw Error(`expected an even number of arguments for operation ${r}, got ${i} instead`);
}
function qu(e, t, n) {
	let r = e.length - 1, i = Pu(e[e.length - 1], t, n), a = vu | J | _u, o = Array(r - 2);
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = Pu(e[t + 2], a, n);
			a &= r.type;
		} catch (e) {
			let n = Au(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		if (a === 0) throw Error("no common type was found among the arguments of match expression");
	}
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = Pu(e[t + 2], a, n);
			o[t] = r;
		} catch (e) {
			let n = Au(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		try {
			let r = Pu(e[t + 3], i.type, n);
			o[t + 1] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 2} of match expression: ${Au(e)}`);
		}
	}
	return [
		Pu(e[1], a, n),
		...o,
		i
	];
}
function Ju(e, t, n) {
	if (!Du(t, yu)) throw Error(`the ${e[0]} operator can only return a color, got ${Eu(t)}`);
}
function Yu(e, t, n) {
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
	let a = new ju(J, i), o;
	try {
		o = Pu(e[2], J, n);
	} catch (e) {
		throw Error(`failed to parse argument 1 in interpolate expression: ${Au(e)}`);
	}
	let s = Array(e.length - 3);
	for (let r = 0; r < s.length; r += 2) {
		try {
			let t = Pu(e[r + 3], J, n);
			s[r] = t;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 2} for interpolate expression: ${Au(e)}`);
		}
		try {
			let i = Pu(e[r + 4], t, n);
			s[r + 1] = i;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 3} for interpolate expression: ${Au(e)}`);
		}
	}
	return [
		a,
		o,
		...s
	];
}
function Xu(e, t, n) {
	let r = Pu(e[e.length - 1], t, n), i = Array(e.length - 1);
	for (let t = 0; t < i.length - 1; t += 2) {
		try {
			let r = Pu(e[t + 1], _u, n);
			i[t] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t} of case expression: ${Au(e)}`);
		}
		try {
			let a = Pu(e[t + 2], r.type, n);
			i[t + 1] = a;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 1} of case expression: ${Au(e)}`);
		}
	}
	return i[i.length - 1] = r, i;
}
function Zu(e, t, n) {
	let r = e[2];
	if (!Array.isArray(r)) throw Error("the second argument for the \"in\" operator must be an array");
	let i;
	if (r[0] === "literal") {
		if (r = r[1], !Array.isArray(r)) throw Error("failed to parse \"in\" expression: the literal operator must be followed by an array");
	} else if (typeof r[0] == "string") throw Error("for the \"in\" operator, a string array should be wrapped in a \"literal\" operator to disambiguate from expressions");
	i = typeof r[0] == "string" ? vu : J;
	let a = Array(r.length);
	for (let e = 0; e < a.length; e++) try {
		let t = Pu(r[e], i, n);
		a[e] = t;
	} catch (t) {
		throw Error(`failed to parse haystack item ${e} for "in" expression: ${Au(t)}`);
	}
	return [Pu(e[1], i, n), ...a];
}
function Qu(e, t, n) {
	let r;
	try {
		r = Pu(e[1], J, n);
	} catch (e) {
		throw Error(`failed to parse first argument in palette expression: ${Au(e)}`);
	}
	let i = e[2];
	if (!Array.isArray(i)) throw Error("the second argument of palette must be an array");
	let a = Array(i.length);
	for (let e = 0; e < a.length; e++) {
		let t;
		try {
			t = Pu(i[e], yu, n);
		} catch (t) {
			throw Error(`failed to parse color at index ${e} in palette expression: ${Au(t)}`);
		}
		if (!(t instanceof ju)) throw Error(`the palette color at index ${e} must be a literal value`);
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
		return new Mu(n, i, ...a);
	};
}
function $u(e, t, n) {
	let r = e[0], i = Fu[r];
	if (!i) throw Error(`unknown operator: ${r}`);
	return i(e, t, n);
}
function ed(e) {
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
		case "GeometryCollection": return ed(e.getGeometries()[0]);
		default: return "";
	}
}
// node_modules/ol/expr/cpu.js
function td() {
	return {
		variables: {},
		properties: {},
		resolution: NaN,
		featureId: null,
		geometryType: ""
	};
}
function nd(e, t, n) {
	return rd(Pu(e, t, n), n);
}
function rd(e, t) {
	if (e instanceof ju) {
		if (e.type === yu && typeof e.value == "string") {
			let t = pu(e.value);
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
		case Y.Coalesce: return od(e, t);
		case Y.Get:
		case Y.Var:
		case Y.Has: return sd(e, t);
		case Y.Id: return (e) => e.featureId ?? "";
		case Y.GeometryType: return (e) => e.geometryType;
		case Y.Concat: {
			let n = e.args.map((e) => rd(e, t));
			return (e) => "".concat(...n.map((t) => (t(e) ?? "").toString()));
		}
		case Y.Resolution: return (e) => e.resolution;
		case Y.Any:
		case Y.All:
		case Y.Between:
		case Y.In:
		case Y.Not: return ld(e, t);
		case Y.Equal:
		case Y.NotEqual:
		case Y.LessThan:
		case Y.LessThanOrEqualTo:
		case Y.GreaterThan:
		case Y.GreaterThanOrEqualTo: return cd(e, t);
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
		case Y.Sqrt: return ud(e, t);
		case Y.Case: return dd(e, t);
		case Y.Match: return fd(e, t);
		case Y.Interpolate:
		case Y.InterpolateHcl: return pd(e, t);
		case Y.ToString: return md(e, t);
		case Y.Array: return id(e, t);
		case Y.Color: return ad(e, t);
		default: throw Error(`Unsupported operator ${n}`);
	}
}
function id(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = rd(e.args[i], t);
	if (e.type === yu && (n === 3 || n === 4)) {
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
function ad(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = rd(e.args[i], t);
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
function od(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = rd(e.args[n], t);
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
function sd(e, t) {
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
function cd(e, t) {
	let n = e.operator, r = rd(e.args[0], t), i = rd(e.args[1], t);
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
function ld(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = rd(e.args[n], t);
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
function ud(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = rd(e.args[n], t);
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
function dd(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = rd(e.args[i], t);
	return (e) => {
		for (let t = 0; t < n - 1; t += 2) if (r[t](e)) return r[t + 1](e);
		return r[n - 1](e);
	};
}
function fd(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = rd(e.args[i], t);
	return (e) => {
		let t = r[0](e);
		for (let i = 1; i < n - 1; i += 2) if (t === r[i](e)) return r[i + 1](e);
		return r[n - 1](e);
	};
}
function pd(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = rd(e.args[i], t);
	let i = e.operator === Y.InterpolateHcl ? _d : gd;
	return (e) => {
		let t = r[0](e), a = r[1](e), o, s;
		for (let c = 2; c < n; c += 2) {
			let n = r[c](e), l = r[c + 1](e), u = Array.isArray(l);
			if (u && (l = ou(l)), n >= a) return c === 2 ? l : u ? i(t, a, o, s, n, l) : hd(t, a, o, s, n, l);
			o = n, s = l;
		}
		return s;
	};
}
function md(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = rd(e.args[n], t);
	switch (n) {
		case Y.ToString: return (t) => {
			let n = i[0](t);
			return e.args[0].type === yu ? hu(n) : n.toString();
		};
		default: throw Error(`Unsupported convert operator ${n}`);
	}
}
function hd(e, t, n, r, i, a) {
	let o = i - n;
	if (o === 0) return r;
	let s = t - n;
	return r + (e === 1 ? s / o : (e ** +s - 1) / (e ** +o - 1)) * (a - r);
}
function gd(e, t, n, r, i, a) {
	return i - n === 0 ? r : [
		hd(e, t, n, r[0], i, a[0]),
		hd(e, t, n, r[1], i, a[1]),
		hd(e, t, n, r[2], i, a[2]),
		hd(e, t, n, r[3], i, a[3])
	];
}
function _d(e, t, n, r, i, a) {
	if (i - n === 0) return r;
	let o = du(r), s = du(a), c = s[2] - o[2];
	return c > 180 ? c -= 360 : c < -180 && (c += 360), fu([
		hd(e, t, n, o[0], i, s[0]),
		hd(e, t, n, o[1], i, s[1]),
		o[2] + hd(e, t, n, 0, i, c),
		hd(e, t, n, r[3], i, a[3])
	]);
}
// node_modules/ol/ImageState.js
var $ = {
	IDLE: 0,
	LOADING: 1,
	LOADED: 2,
	ERROR: 3,
	EMPTY: 4
}, vd = class {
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
		let n = yd(e, t);
		return n in this.cache_ ? this.cache_[n] : null;
	}
	getPattern(e, t) {
		let n = yd(e, t);
		return n in this.patternCache_ ? this.patternCache_[n] : null;
	}
	set(e, t, n, r) {
		let i = yd(e, t), a = i in this.cache_;
		if (n && (this.cache_[i] = n), r && n) {
			if (n.getImageState() === $.IDLE && n.load(), n.getImageState() === $.LOADING) n.ready().then(() => {
				let e = $n().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			});
			else {
				let e = $n().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			}
		}
		a || ++this.cacheSize_;
	}
	setSize(e) {
		this.maxCacheSize_ = e, this.expire();
	}
};
function yd(e, t) {
	let n = t ? mu(t) : "null";
	return e + ":" + n;
}
var bd = new vd(), xd = null, Sd = class extends Hn {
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
			xd ||= hr(1, 1, void 0, { willReadFrequently: !0 }), xd.drawImage(e, 0, 0);
			try {
				xd.getImageData(0, 0, 1, 1), this.tainted_ = !1;
			} catch {
				xd = null, this.tainted_ = !0;
			}
		}
		return this.tainted_ === !0;
	}
	dispatchChangeEvent_() {
		this.dispatchEvent(K.CHANGE);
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
				let t = e[0], n = e[1], r = hr(t, n);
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
			this.image_ instanceof HTMLImageElement && Cr(this.image_, this.src_).then((e) => {
				this.image_ = e, this.handleImageLoad_();
			}).catch(this.handleImageError_.bind(this));
		}
	}
	replaceColor_(e) {
		if (!this.color_ || this.canvas_[e] || this.imageState_ !== $.LOADED) return;
		let t = this.image_;
		if (!t) return;
		let n = hr(Math.ceil(t.width * e), Math.ceil(t.height * e)), r = n.canvas;
		n.scale(e, e), n.drawImage(t, 0, 0), n.globalCompositeOperation = "multiply", n.fillStyle = nu(this.color_), n.fillRect(0, 0, r.width / e, r.height / e), n.globalCompositeOperation = "destination-in", n.drawImage(t, 0, 0), this.canvas_[e] = r;
	}
	ready() {
		return this.ready_ ||= new Promise((e) => {
			if (this.imageState_ === $.LOADED || this.imageState_ === $.ERROR) e();
			else {
				let t = () => {
					(this.imageState_ === $.LOADED || this.imageState_ === $.ERROR) && (this.removeEventListener(K.CHANGE, t), e());
				};
				this.addEventListener(K.CHANGE, t);
			}
		}), this.ready_;
	}
};
function Cd(e, t, n, r, i, a) {
	let o = t === void 0 ? void 0 : bd.get(t, i);
	return o || (o = new Sd(e, e && "src" in e ? e.src || void 0 : t, n, r, i), t !== void 0 && bd.set(t, i, o, a)), a && o && t !== void 0 && !bd.getPattern(t, i) && bd.set(t, i, o, a), o;
}
// node_modules/ol/colorlike.js
function wd(e) {
	return e ? Array.isArray(e) ? hu(e) : typeof e == "object" && "src" in e ? Td(e) : e : null;
}
function Td(e) {
	if (!e.offset || !e.size) return bd.getPattern(e.src, e.color ?? null);
	let t = e.src + ":" + e.offset, n = bd.getPattern(t, e.color ?? null);
	if (n) return n;
	let r = bd.get(e.src, null);
	if (!r || r.getImageState() !== $.LOADED) return null;
	let i = hr(e.size[0], e.size[1]);
	return i.drawImage(r.getImage(1), e.offset[0], e.offset[1], e.size[0], e.size[1], 0, 0, e.size[0], e.size[1]), Cd(i.canvas, t, {}, $.LOADED, e.color ?? null, !0), bd.getPattern(t, e.color ?? null);
}
// node_modules/ol/render/canvas.js
var Ed = "10px sans-serif", Dd = "#000", Od = "round", kd = [], Ad = "round", jd = "#000", Md = "center", Nd = "middle", Pd = [
	0,
	0,
	0,
	0
], Fd = new xn(), Id = null, Ld, Rd = {}, zd = /* @__PURE__ */ new Set([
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
function Bd(e, t, n) {
	return `${e} ${t} 16px "${n}"`;
}
var Vd = (function() {
	let e, t;
	async function n(e) {
		await t.ready;
		let n = Mc(e);
		if (!n) return !1;
		let r = n.families[0].toLowerCase(), i = n.weight, a = [];
		return t.forEach((e) => {
			let t = e.family.replace(/^['"]|['"]$/g, "").toLowerCase(), o = jc[e.weight] || e.weight;
			t === r && e.style === n.style && o == i && a.push(e);
		}), a.length !== 0 && (await Promise.all(a.map((e) => e.load().then(() => !0, () => !1)))).some((e) => e);
	}
	async function r() {
		await t.ready;
		let i = !0, a = Fd.getProperties(), o = Object.keys(a).filter((e) => a[e] < 100);
		for (let e = o.length - 1; e >= 0; --e) {
			let t = o[e], r = a[t];
			r < 100 && (await n(t) ? (Kn(Rd), Fd.set(t, 100)) : (r += 10, Fd.set(t, r, !0), r < 100 && (i = !1)));
		}
		e = void 0, i || (e = setTimeout(r, 100));
	}
	return async function(n) {
		t ||= Bn ? self.fonts : document.fonts;
		let i = Mc(n);
		if (!i) return;
		let a = i.families, o = !1;
		for (let e of a) {
			if (zd.has(e)) continue;
			let t = Bd(i.style, i.weight, e);
			Fd.get(t) === void 0 && (Fd.set(t, 0, !0), o = !0);
		}
		o && (clearTimeout(e), e = setTimeout(r, 100));
	};
})(), Hd = (function() {
	let e;
	return function(t) {
		let n = Rd[t];
		if (n == null) {
			if (Bn) {
				let e = Mc(t), r = Ud(t, "Žg");
				n = (!e || isNaN(Number(e.lineHeight)) ? 1.2 : Number(e.lineHeight)) * (r.actualBoundingBoxAscent + r.actualBoundingBoxDescent);
			} else e || (e = document.createElement("div"), e.innerHTML = "M", e.style.minHeight = "0", e.style.maxHeight = "none", e.style.height = "auto", e.style.padding = "0", e.style.border = "none", e.style.position = "absolute", e.style.display = "block", e.style.left = "-99999px"), e.style.font = t, document.body.appendChild(e), n = e.offsetHeight, document.body.removeChild(e);
			Rd[t] = n;
		}
		return n;
	};
})();
function Ud(e, t) {
	return Id ||= hr(1, 1), e != Ld && (Id.font = e, Ld = Id.font), Id.measureText(t);
}
function Wd(e, t) {
	return Ud(e, t).width;
}
function Gd(e, t, n) {
	if (t in n) return n[t];
	let r = t.split("\n").reduce((t, n) => Math.max(t, Wd(e, n)), 0);
	return n[t] = r, r;
}
function Kd(e, t) {
	let n = [], r = [], i = [], a = 0, o = 0, s = 0, c = 0;
	for (let l = 0, u = t.length; l <= u; l += 2) {
		let d = t[l];
		if (d === "\n" || l === u) {
			a = Math.max(a, o), i.push(o), o = 0, s += c, c = 0;
			continue;
		}
		let f = t[l + 1] || e.font, p = Wd(f, d);
		n.push(p), o += p;
		let m = Hd(f);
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
function qd(e, t, n, r, i, a, o, s, c, l, u) {
	e.save(), n !== 1 && (e.globalAlpha === void 0 ? e.globalAlpha = function(e) {
		return e.globalAlpha *= n;
	} : e.globalAlpha *= n), t && e.transform.apply(e, t), r.contextInstructions ? (e.translate(c, l), e.scale(u[0], u[1]), Jd(r, e)) : u[0] < 0 || u[1] < 0 ? (e.translate(c, l), e.scale(u[0], u[1]), e.drawImage(r, i, a, o, s, 0, 0, o, s)) : e.drawImage(r, i, a, o, s, c, l, o * u[0], s * u[1]), e.restore();
}
function Jd(e, t) {
	let n = t, r = e.contextInstructions;
	for (let e = 0, t = r.length; e < t; e += 2) if (Array.isArray(r[e + 1])) n[r[e]].apply(n, r[e + 1]);
	else {
		let t = r[e];
		n[t] = r[e + 1];
	}
}
// node_modules/ol/style/Image.js
var Yd = class e {
	constructor(e) {
		this.opacity_ = e.opacity, this.rotateWithView_ = e.rotateWithView, this.rotation_ = e.rotation, this.scale_ = e.scale, this.scaleArray_ = Xn(e.scale), this.displacement_ = e.displacement, this.declutterMode_ = e.declutterMode;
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
		return Ur();
	}
	getImage(e) {
		return Ur();
	}
	getHitDetectionImage() {
		return Ur();
	}
	getPixelRatio(e) {
		return 1;
	}
	getImageState() {
		return Ur();
	}
	getImageSize() {
		return Ur();
	}
	getOrigin() {
		return Ur();
	}
	getSize() {
		return Ur();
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
		this.scale_ = e, this.scaleArray_ = Xn(e);
	}
	listenImageChange(e) {
		Ur();
	}
	load() {
		Ur();
	}
	unlistenImageChange(e) {
		Ur();
	}
	ready() {
		return Promise.resolve();
	}
}, Xd = class e extends Yd {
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
		let t = this.fill_?.getKey(), n = `${e},${this.angle_},${this.radius},${this.radius2_},${this.points_},${t}` + Object.values(this.renderOptions_).join(","), r = bd.get(n, null)?.getImage(1);
		if (!r) {
			let t = this.renderOptions_, i = Math.ceil(t.size * e), a = hr(i, i);
			this.draw_(t, a, e), r = a.canvas;
			let o = new Sd(r, void 0, {}, $.LOADED, null);
			bd.set(n, null, o), createImageBitmap(r).then((e) => {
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
		let e = Od, t = Ad, n = 0, r = null, i = 0, a, o = 0;
		this.stroke_ && (a = wd(this.stroke_.getColor() ?? "#000"), o = this.stroke_.getWidth() ?? 1, r = this.stroke_.getLineDash(), i = this.stroke_.getLineDashOffset() ?? 0, t = this.stroke_.getLineJoin() ?? "round", e = this.stroke_.getLineCap() ?? "round", n = this.stroke_.getMiterLimit() ?? 10);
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
			e === null && (e = Dd), t.fillStyle = wd(e), t.fill();
		}
		e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineCap = e.lineCap, t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	createHitDetectionCanvas_(e) {
		let t;
		if (this.fill_) {
			let n = this.fill_.getColor(), r = 0;
			typeof n == "string" && (n = mu(n)), n === null ? r = 1 : Array.isArray(n) && (r = n.length === 4 ? n[3] : 1), r === 0 && (t = hr(e.size, e.size), this.drawHitDetectionCanvas_(e, t));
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
		t.translate(e.size / 2, e.size / 2), this.createPath_(t), t.fillStyle = Dd, t.fill(), e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	ready() {
		return this.fill_ ? this.fill_.ready() : Promise.resolve();
	}
}, Zd = class e extends Xd {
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
}, Qd = class e {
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
			let t = Cd(null, e.src, { crossOrigin: "anonymous" }, void 0, e.offset ? null : e.color ? e.color : null, !(e.offset && e.size));
			t.ready().then(() => {
				this.patternImage_ = null;
			}), t.getImageState() === $.IDLE && t.load(), t.getImageState() === $.LOADING && (this.patternImage_ = t);
		}
		this.color_ = e;
	}
	getKey() {
		let e = this.getColor();
		return e ? e instanceof CanvasPattern || e instanceof CanvasGradient ? Rr(e) : typeof e == "object" && "src" in e ? e.src + ":" + e.offset : mu(e).toString() : "";
	}
	loading() {
		return !!this.patternImage_;
	}
	ready() {
		return this.patternImage_ ? this.patternImage_.ready() : Promise.resolve();
	}
};
// node_modules/ol/style/Icon.js
function $d(e, t, n, r) {
	return n !== void 0 && r !== void 0 ? [n / e, r / t] : n === void 0 ? r === void 0 ? 1 : r / t : n / e;
}
var ef = class e extends Yd {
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
		rr(!(o !== void 0 && a), "`image` and `src` cannot be provided at the same time"), (o === void 0 || o.length === 0) && a && (o = a.src || Rr(a)), rr(o !== void 0 && o.length > 0, "A defined and non-empty `src` or `image` must be provided"), rr(e.width === void 0 && e.height === void 0 || e.scale === void 0, "`width` or `height` cannot be provided together with `scale`");
		let s;
		if (e.src === void 0 ? a !== void 0 && (s = "complete" in a ? a.complete ? a.src ? $.LOADED : $.IDLE : $.LOADING : $.LOADED) : s = $.IDLE, this.color_ = e.color === void 0 ? null : mu(e.color), this.iconImage_ = Cd(a, o, {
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
						n && this.setScale($d(n[0], n[1], e.width, e.height));
					};
					this.listenImageChange(t);
					return;
				}
			}
			t !== void 0 && this.setScale($d(t, n, e.width, e.height));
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
		let t = e ? mu(e) : null;
		if (this.color_ === t || this.color_ && t && this.color_.length === t.length && this.color_.every((e, n) => e === t[n])) return;
		this.color_ = t;
		let n = this.getSrc(), r = n === void 0 ? this.getHitDetectionImage() : null, i = n === void 0 ? this.iconImage_.getImageState() : $.IDLE;
		this.iconImage_ = Cd(r, n, {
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
		this.iconImage_ = Cd(null, e, {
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
		this.iconImage_.addEventListener(K.CHANGE, e);
	}
	load() {
		this.iconImage_.load();
	}
	unlistenImageChange(e) {
		this.iconImage_.removeEventListener(K.CHANGE, e);
	}
	ready() {
		return this.iconImage_.ready();
	}
}, tf = class e {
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
}, nf = class e {
	constructor(e) {
		e ||= {}, this.geometry_ = null, this.geometryFunction_ = sf, e.geometry !== void 0 && this.setGeometry(e.geometry), this.fill_ = e.fill === void 0 ? null : e.fill, this.image_ = e.image === void 0 ? null : e.image, this.renderer_ = e.renderer === void 0 ? null : e.renderer, this.hitDetectionRenderer_ = e.hitDetectionRenderer === void 0 ? null : e.hitDetectionRenderer, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.text_ = e.text === void 0 ? null : e.text, this.zIndex_ = e.zIndex;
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
		}) : this.geometryFunction_ = sf, this.geometry_ = e;
	}
	setZIndex(e) {
		this.zIndex_ = e;
	}
};
function rf(e) {
	let t;
	if (typeof e == "function") t = e;
	else {
		let n;
		Array.isArray(e) ? n = e : (rr(typeof e.getZIndex == "function", "Expected an `Style` or an array of `Style`"), n = [e]), t = function() {
			return n;
		};
	}
	return t;
}
var af = null;
function of(e, t) {
	if (!af) {
		let e = new Qd({ color: "rgba(255,255,255,0.4)" }), t = new tf({
			color: "#3399CC",
			width: 1.25
		});
		af = [new nf({
			image: new Zd({
				fill: e,
				stroke: t,
				radius: 5
			}),
			fill: e,
			stroke: t
		})];
	}
	return af;
}
function sf(e) {
	return e.getGeometry();
}
// node_modules/ol/style/Text.js
var cf = "#333", lf = class e {
	constructor(e) {
		e ||= {}, this.font_ = e.font, this.rotation_ = e.rotation, this.rotateWithView_ = e.rotateWithView, this.keepUpright_ = e.keepUpright, this.scale_ = e.scale, this.scaleArray_ = Xn(e.scale === void 0 ? 1 : e.scale), this.text_ = e.text, this.textAlign_ = e.textAlign, this.justify_ = e.justify, this.repeat_ = e.repeat, this.textBaseline_ = e.textBaseline, this.fill_ = e.fill === void 0 ? new Qd({ color: cf }) : e.fill, this.maxAngle_ = e.maxAngle === void 0 ? Math.PI / 4 : e.maxAngle, this.placement_ = e.placement === void 0 ? "point" : e.placement, this.overflow_ = !!e.overflow, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.offsetX_ = e.offsetX === void 0 ? 0 : e.offsetX, this.offsetY_ = e.offsetY === void 0 ? 0 : e.offsetY, this.backgroundFill_ = e.backgroundFill ? e.backgroundFill : null, this.backgroundStroke_ = e.backgroundStroke ? e.backgroundStroke : null, this.padding_ = e.padding === void 0 ? null : e.padding, this.declutterMode_ = e.declutterMode;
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
			fill: this.getFill() instanceof Qd ? this.getFill().clone() : this.getFill(),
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
		this.scale_ = e, this.scaleArray_ = Xn(e === void 0 ? 1 : e);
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
function uf(e) {
	return !0;
}
function df(e, t) {
	t ??= Nu();
	let n = mf(e, t), r = td();
	return function(e, i) {
		if (r.properties = e.getPropertiesInternal() ?? {}, r.resolution = i, t.featureId) {
			let t = e.getId();
			t === void 0 ? r.featureId = null : r.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (r.geometryType = ed(t));
		}
		return n(r);
	};
}
function ff(e, t) {
	t ??= Nu();
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = hf(e[i], t);
	let i = td(), a = Array(n);
	return function(e, o) {
		if (i.properties = e.getPropertiesInternal() ?? {}, i.resolution = o, t.featureId) {
			let t = e.getId();
			t === void 0 ? i.featureId = null : i.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (i.geometryType = ed(t));
		}
		let s = 0;
		for (let e = 0; e < n; ++e) {
			let t = r[e](i);
			t && (a[s] = t, s += 1);
		}
		return a.length = s, a;
	};
}
function pf(e, t) {
	if (t ??= Nu(), !Array.isArray(e)) return ff([e], t);
	let n = e.length;
	if ("style" in e[0]) {
		let r = Array(n);
		for (let t = 0; t < n; ++t) {
			let n = e[t];
			if (!("style" in n)) throw Error("Expected a list of rules with a style property");
			r[t] = n;
		}
		return df(r, t);
	}
	return ff(e, t);
}
function mf(e, t) {
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) {
		let n = e[i], a = "filter" in n && n.filter !== void 0 ? nd(n.filter, _u, t) : uf, o;
		if (Array.isArray(n.style)) {
			let e = n.style.length;
			o = Array(e);
			for (let r = 0; r < e; ++r) o[r] = hf(n.style[r], t);
		} else o = [hf(n.style, t)];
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
function hf(e, t) {
	let n = gf(e, "", t), r = _f(e, "", t), i = vf(e, t), a = yf(e, t), o = wf(e, "z-index", t);
	if (!n && !r && !i && !a && !Dn(e)) throw Error("No fill, stroke, point, or text symbolizer properties in style: " + JSON.stringify(e));
	let s = new nf();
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
function gf(e, t, n) {
	let r;
	if (t + "fill-pattern-src" in e) r = Ef(e, t + "fill-", n);
	else {
		if (Cf(e, t + "fill-color") === "none") return (e) => null;
		r = Of(e, t + "fill-color", n);
	}
	if (!r) return null;
	let i = new Qd();
	return function(e) {
		let t = r(e);
		return t === Kl ? null : (i.setColor(t), i);
	};
}
function _f(e, t, n) {
	let r = wf(e, t + "stroke-width", n), i = Of(e, t + "stroke-color", n);
	if (!r && !i) return null;
	let a = Tf(e, t + "stroke-line-cap", n), o = Tf(e, t + "stroke-line-join", n), s = kf(e, t + "stroke-line-dash", n), c = wf(e, t + "stroke-line-dash-offset", n), l = wf(e, t + "stroke-miter-limit", n), u = wf(e, t + "stroke-offset", n), d = new tf();
	return function(e) {
		if (i) {
			let t = i(e);
			if (t === Kl) return null;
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
function vf(e, t) {
	let n = "text-", r = Tf(e, "text-value", t);
	if (!r) return null;
	let i = gf(e, n, t), a = gf(e, "text-background-", t), o = _f(e, n, t), s = _f(e, "text-background-", t), c = Tf(e, "text-font", t), l = wf(e, "text-max-angle", t), u = wf(e, "text-offset-x", t), d = wf(e, "text-offset-y", t), f = Df(e, "text-overflow", t), p = Tf(e, "text-placement", t), m = wf(e, "text-repeat", t), h = Mf(e, "text-scale", t), g = Df(e, "text-rotate-with-view", t), _ = wf(e, "text-rotation", t), v = Tf(e, "text-align", t), y = Tf(e, "text-justify", t), b = Tf(e, "text-baseline", t), x = Df(e, "text-keep-upright", t), S = kf(e, "text-padding", t), C = new lf({ declutterMode: zf(e, "text-declutter-mode") });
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
function yf(e, t) {
	return "icon-src" in e ? bf(e, t) : "shape-points" in e ? xf(e, t) : "circle-radius" in e ? Sf(e, t) : null;
}
function bf(e, t) {
	let n = "icon-src", r = Vf(Cf(e, n), n), i = Af(e, "icon-anchor", t), a = Mf(e, "icon-scale", t), o = wf(e, "icon-opacity", t), s = Af(e, "icon-displacement", t), c = wf(e, "icon-rotation", t), l = Df(e, "icon-rotate-with-view", t), u = If(e, "icon-anchor-origin"), d = Lf(e, "icon-anchor-x-units"), f = Lf(e, "icon-anchor-y-units"), p = Cf(e, "icon-color"), m, h = null;
	p !== void 0 && (Array.isArray(p) && p.length > 0 && typeof p[0] == "string" ? h = Of(e, "icon-color", t) : m = Uf(p, "icon-color"));
	let g = Ff(e, "icon-cross-origin"), _ = Rf(e, "icon-offset"), v = If(e, "icon-offset-origin"), y = Nf(e, "icon-width"), b = {
		src: r,
		anchorOrigin: u,
		anchorXUnits: d,
		anchorYUnits: f,
		crossOrigin: g,
		offset: _,
		offsetOrigin: v,
		height: Nf(e, "icon-height"),
		width: y,
		size: Pf(e, "icon-size"),
		declutterMode: zf(e, "icon-declutter-mode")
	}, x = null;
	return function(e) {
		if (x) h && x.setColor(h(e));
		else {
			let t = h ? h(e) : m;
			x = new ef(t === void 0 ? Object.assign({}, b) : Object.assign({}, b, { color: t }));
		}
		return o && x.setOpacity(o(e)), s && x.setDisplacement(s(e)), c && x.setRotation(c(e)), l && x.setRotateWithView(l(e)), a && x.setScale(a(e)), i && x.setAnchor(i(e)), x;
	};
}
function xf(e, t) {
	let n = "shape-", r = "shape-points", i = "shape-radius", a = Hf(Cf(e, r), r);
	if (!(i in e)) throw Error(`Expected a number for ${i}`);
	let o = wf(e, i, t), s = Cf(e, i), c = typeof s == "number" ? s : 5, l = "shape-radius2", u = wf(e, l, t), d = Cf(e, l), f = typeof d == "number" ? d : void 0, p = gf(e, n, t), m = _f(e, n, t), h = Mf(e, "shape-scale", t), g = Af(e, "shape-displacement", t), _ = wf(e, "shape-rotation", t), v = Df(e, "shape-rotate-with-view", t), y = new Xd({
		points: a,
		radius: c,
		radius2: f,
		angle: Nf(e, "shape-angle"),
		declutterMode: zf(e, "shape-declutter-mode")
	});
	return function(e) {
		return o && y.setRadius(o(e)), u && y.setRadius2(u(e)), p && y.setFill(p(e)), m && y.setStroke(m(e)), g && y.setDisplacement(g(e)), _ && y.setRotation(_(e)), v && y.setRotateWithView(v(e)), h && y.setScale(h(e)), y;
	};
}
function Sf(e, t) {
	let n = "circle-", r = gf(e, n, t), i = _f(e, n, t), a = wf(e, "circle-radius", t), o = Mf(e, "circle-scale", t), s = Af(e, "circle-displacement", t), c = wf(e, "circle-rotation", t), l = Df(e, "circle-rotate-with-view", t), u = new Zd({
		radius: 5,
		declutterMode: zf(e, "circle-declutter-mode")
	});
	return function(e) {
		return a && u.setRadius(a(e)), r && u.setFill(r(e)), i && u.setStroke(i(e)), s && u.setDisplacement(s(e)), c && u.setRotation(c(e)), l && u.setRotateWithView(l(e)), o && u.setScale(o(e)), u;
	};
}
function Cf(e, t) {
	if (!(t in e)) return;
	let n = e[t];
	return n === void 0 ? void 0 : n;
}
function wf(e, t, n) {
	let r = Cf(e, t);
	if (r === void 0) return;
	let i = nd(r, J, n);
	return function(e) {
		return Hf(i(e), t);
	};
}
function Tf(e, t, n) {
	let r = Cf(e, t);
	if (r === void 0) return null;
	let i = nd(r, vu, n);
	return function(e) {
		return Vf(i(e), t);
	};
}
function Ef(e, t, n) {
	let r = Tf(e, t + "pattern-src", n), i = jf(e, t + "pattern-offset", n), a = jf(e, t + "pattern-size", n), o = Of(e, t + "color", n);
	return function(e) {
		return r ? {
			src: r(e),
			offset: i ? i(e) : null,
			size: a ? a(e) : null,
			color: o ? o(e) : null
		} : null;
	};
}
function Df(e, t, n) {
	let r = Cf(e, t);
	if (r === void 0) return null;
	let i = nd(r, _u, n);
	return function(e) {
		let n = i(e);
		if (typeof n != "boolean") throw Error(`Expected a boolean for ${t}`);
		return n;
	};
}
function Of(e, t, n) {
	let r = Cf(e, t);
	if (r === void 0) return null;
	let i = nd(r, yu, n);
	return function(e) {
		return Uf(i(e), t);
	};
}
function kf(e, t, n) {
	let r = Cf(e, t);
	if (r === void 0) return null;
	if (Array.isArray(r) && (r.length === 0 || typeof r[0] != "string")) {
		let e = r.map((e, r) => {
			if (typeof e == "number") return () => e;
			let i = nd(e, J, n);
			return function(e) {
				return Hf(i(e), `${t}[${r}]`);
			};
		});
		return function(t) {
			let n = Array(e.length);
			for (let r = 0; r < e.length; ++r) n[r] = e[r](t);
			return n;
		};
	}
	let i = nd(r, bu, n);
	return function(e) {
		return Bf(i(e), t);
	};
}
function Af(e, t, n) {
	let r = Cf(e, t);
	if (r === void 0) return null;
	let i = nd(r, bu, n);
	return function(e) {
		let n = Bf(i(e), t);
		if (n.length !== 2) throw Error(`Expected two numbers for ${t}`);
		return n;
	};
}
function jf(e, t, n) {
	let r = Cf(e, t);
	if (r === void 0) return null;
	let i = nd(r, bu, n);
	return function(e) {
		return Wf(i(e), t);
	};
}
function Mf(e, t, n) {
	let r = Cf(e, t);
	if (r === void 0) return null;
	let i = nd(r, bu | J, n);
	return function(e) {
		return Gf(i(e), t);
	};
}
function Nf(e, t) {
	let n = Cf(e, t);
	if (n !== void 0) {
		if (typeof n != "number") throw Error(`Expected a number for ${t}`);
		return n;
	}
}
function Pf(e, t) {
	let n = Cf(e, t);
	if (n !== void 0) {
		if (typeof n == "number") return Xn(n);
		if (!Array.isArray(n) || n.length !== 2 || typeof n[0] != "number" || typeof n[1] != "number") throw Error(`Expected a number or size array for ${t}`);
		return n;
	}
}
function Ff(e, t) {
	let n = Cf(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		return n;
	}
}
function If(e, t) {
	let n = Cf(e, t);
	if (n !== void 0) {
		if (n !== "bottom-left" && n !== "bottom-right" && n !== "top-left" && n !== "top-right") throw Error(`Expected bottom-left, bottom-right, top-left, or top-right for ${t}`);
		return n;
	}
}
function Lf(e, t) {
	let n = Cf(e, t);
	if (n !== void 0) {
		if (n !== "pixels" && n !== "fraction") throw Error(`Expected pixels or fraction for ${t}`);
		return n;
	}
}
function Rf(e, t) {
	let n = Cf(e, t);
	if (n !== void 0) return Bf(n, t);
}
function zf(e, t) {
	let n = Cf(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		if (n !== "declutter" && n !== "obstacle" && n !== "none") throw Error(`Expected declutter, obstacle, or none for ${t}`);
		return n;
	}
}
function Bf(e, t) {
	if (!Array.isArray(e)) throw Error(`Expected an array for ${t}`);
	let n = e.length;
	for (let r = 0; r < n; ++r) if (typeof e[r] != "number") throw Error(`Expected an array of numbers for ${t}`);
	return e;
}
function Vf(e, t) {
	if (typeof e != "string") throw Error(`Expected a string for ${t}`);
	return e;
}
function Hf(e, t) {
	if (typeof e != "number") throw Error(`Expected a number for ${t}`);
	return e;
}
function Uf(e, t) {
	if (typeof e == "string") return e;
	let n = Bf(e, t), r = n.length;
	if (r < 3 || r > 4) throw Error(`Expected a color with 3 or 4 values for ${t}`);
	return n;
}
function Wf(e, t) {
	let n = Bf(e, t);
	if (n.length !== 2) throw Error(`Expected an array of two numbers for ${t}`);
	return n;
}
function Gf(e, t) {
	return typeof e == "number" ? e : Wf(e, t);
}
// node_modules/ol/layer/BaseVector.js
var Kf = { RENDER_ORDER: "renderOrder" }, qf = class extends El {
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
		return this.get(Kf.RENDER_ORDER);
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
		e.declutter ||= {}, n in e.declutter || (e.declutter[n] = new jl(9));
		let r = this.getRenderer();
		r && r.renderDeclutter(e, t);
	}
	setRenderOrder(e) {
		this.set(Kf.RENDER_ORDER, e);
	}
	setStyle(e) {
		this.style_ = e === void 0 ? of : e ?? null;
		let t = Jf(e);
		this.styleFunction_ = e === null || t === null ? void 0 : rf(t), this.changed();
	}
	setDeclutter(e) {
		this.declutter_ = e ? String(e) : void 0, this.changed();
	}
};
function Jf(e) {
	if (e === void 0) return of;
	if (!e) return null;
	if (typeof e == "function" || e instanceof nf) return e;
	if (Array.isArray(e) && e.length === 0) return [];
	if (Array.isArray(e) && e[0] instanceof nf) {
		let t = e.length, n = Array(t);
		for (let r = 0; r < t; ++r) {
			let t = e[r];
			if (!(t instanceof nf)) throw Error("Expected a list of style instances");
			n[r] = t;
		}
		return n;
	}
	return pf(e);
}
// node_modules/ol/render/Event.js
var Yf = class extends wn {
	constructor(e, t, n, r) {
		super(e), this.inversePixelTransform = t, this.frameState = n, this.context = r ?? void 0;
	}
}, Xf = class extends yn {
	constructor(e) {
		super(), this.map_ = e;
	}
	dispatchRenderEvent(e, t) {
		Ur();
	}
	calculateMatrices2D(e) {
		let t = e.viewState, n = e.coordinateToPixelTransform, r = e.pixelToCoordinateTransform;
		kr(n, e.size[0] / 2, e.size[1] / 2, 1 / t.resolution, -1 / t.resolution, -t.rotation, -t.center[0], -t.center[1]), In(r, n);
	}
	forEachFeatureAtCoordinate(e, t, n, r, i, a, o, s) {
		let c, l = t.viewState;
		function u(e, t, n, r) {
			return i.call(a, t, e ? n : null, r);
		}
		let d = l.projection, f = or(e.slice(), d), p = [[0, 0]];
		if (d.canWrapX() && r) {
			let e = d.getExtent(), t = Br(e);
			p.push([-t, 0], [t, 0]);
		}
		let m = t.layerStatesArray, h = m.length, g = [], _ = [];
		for (let r = 0; r < p.length; r++) for (let i = h - 1; i >= 0; --i) {
			let a = m[i], d = a.layer;
			if (d.hasRenderer() && Dl(a, l) && o.call(s, d)) {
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
		return this.forEachFeatureAtCoordinate(e, t, n, r, Ln, this, i, a) !== void 0;
	}
	getMap() {
		return this.map_;
	}
	renderFrame(e) {
		Ur();
	}
	scheduleExpireIconCache(e) {
		bd.canExpireCache() && e.postRenderFunctions.push(Zf);
	}
};
function Zf(e, t) {
	bd.expire();
}
// node_modules/ol/renderer/Composite.js
var Qf = class extends Xf {
	constructor(e) {
		super(e), this.fontChangeListenerKey_ = W(Fd, Nn.PROPERTYCHANGE, e.redrawText, e), this.element_ = Bn ? xr() : document.createElement("div");
		let t = this.element_.style;
		t.position = "absolute", t.width = "100%", t.height = "100%", t.zIndex = "0", this.element_.className = Ec + " ol-layers";
		let n = e.getViewport();
		n && n.insertBefore(this.element_, n.firstChild || null), this.children_ = [], this.renderedVisible_ = !0;
	}
	dispatchRenderEvent(e, t) {
		let n = this.getMap();
		if (n.hasListener(e)) {
			let r = new Yf(e, void 0, t);
			n.dispatchEvent(r);
		}
	}
	disposeInternal() {
		Wn(this.fontChangeListenerKey_), this.element_.remove(), super.disposeInternal();
	}
	renderFrame(e) {
		if (!e) {
			this.renderedVisible_ &&= (this.element_.style.display = "none", !1);
			return;
		}
		this.calculateMatrices2D(e), this.dispatchRenderEvent(Tl.PRECOMPOSE, e);
		let t = e.layerStatesArray.sort((e, t) => e.zIndex - t.zIndex);
		t.some((e) => e.layer instanceof qf && e.layer.getDeclutter()) && (e.declutter = {});
		let n = e.viewState;
		this.children_.length = 0;
		let r = this.getMap().getTargetElement(), i;
		ur(r) && (i = r.getContext("2d"), i.setTransform(1, 0, 0, 1, 0, 0), i.clearRect(0, 0, r.width, r.height));
		let a = [], o = i ? r : null;
		for (let r = 0, i = t.length; r < i; ++r) {
			let i = t[r];
			e.layerIndex = r;
			let s = i.layer, c = s.getSourceState();
			if (!Dl(i, n) || c != "ready" && c != "undefined") {
				s.unrender();
				continue;
			}
			let l = s.render(e, o);
			l && (l !== o && (this.children_.push(l), o = l), a.push(i));
		}
		if (this.declutter(e, a), fr(this.element_, this.children_), i) for (let e of this.children_) {
			let t = e.firstElementChild || e, n = e.style.backgroundColor;
			if (n && (!ur(t) || t.width > 0) && (i.fillStyle = n, i.fillRect(0, 0, i.canvas.width, i.canvas.height)), !ur(t) || t.width === 0) continue;
			i.save();
			let r = e.style.opacity || t.style.opacity;
			i.globalAlpha = r === "" ? 1 : Number(r);
			let a = t.style.transform;
			if (a) i.transform(...Sn(a));
			else {
				let e = parseFloat(t.style.width) / t.width, n = parseFloat(t.style.height) / t.height;
				i.transform(e, 0, 0, n, 0, 0);
			}
			i.drawImage(t, 0, 0), i.restore();
		}
		this.dispatchRenderEvent(Tl.POSTCOMPOSE, e), this.renderedVisible_ ||= (this.element_.style.display = "", !0), this.scheduleExpireIconCache(e);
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
function $f(e) {
	e instanceof El ? e.setMapInternal(null) : e instanceof wl && e.getLayers().forEach($f);
}
function ep(e, t) {
	if (e instanceof El) e.setMapInternal(t);
	else if (e instanceof wl) {
		let n = e.getLayers().getArray();
		for (let e = 0, r = n.length; e < r; ++e) ep(n[e], t);
	}
}
var tp = class extends xn {
	constructor(e) {
		super(), e ||= {}, this.on, this.once, this.un;
		let t = np(e);
		this.renderComplete_ = !1, this.loaded_ = !0, this.boundHandleBrowserEvent_ = this.handleBrowserEvent.bind(this), this.ctrlKey_ = !1, this.boundHandleCtrlKey_ = this.handleCtrlKey_.bind(this), this.maxTilesLoading_ = e.maxTilesLoading === void 0 ? 16 : e.maxTilesLoading, this.pixelRatio_ = e.pixelRatio === void 0 ? Or : e.pixelRatio, this.postRenderTimeoutHandle_, this.animationDelayKey_, this.animationDelay_ = this.animationDelay_.bind(this), this.coordinateToPixelTransform_ = Vn(), this.pixelToCoordinateTransform_ = Vn(), this.frameIndex_ = 0, this.frameState_ = null, this.previousExtent_ = null, this.viewPropertyListenerKey_ = null, this.viewChangeListenerKey_ = null, this.layerGroupPropertyListenerKeys_ = null, this.viewport_, this.overlayContainer_, this.overlayContainerStopEvent_, Bn || (this.viewport_ = document.createElement("div"), this.viewport_.className = "ol-viewport" + ("ontouchstart" in window ? " ol-touch" : ""), this.viewport_.style.position = "relative", this.viewport_.style.overflow = "hidden", this.viewport_.style.width = "100%", this.viewport_.style.height = "100%", this.overlayContainer_ = document.createElement("div"), this.overlayContainer_.style.position = "absolute", this.overlayContainer_.style.zIndex = "0", this.overlayContainer_.style.width = "100%", this.overlayContainer_.style.height = "100%", this.overlayContainer_.style.pointerEvents = "none", this.overlayContainer_.className = "ol-overlaycontainer", this.viewport_.appendChild(this.overlayContainer_), this.overlayContainerStopEvent_ = document.createElement("div"), this.overlayContainerStopEvent_.style.position = "absolute", this.overlayContainerStopEvent_.style.zIndex = "0", this.overlayContainerStopEvent_.style.width = "100%", this.overlayContainerStopEvent_.style.height = "100%", this.overlayContainerStopEvent_.style.pointerEvents = "none", this.overlayContainerStopEvent_.className = "ol-overlaycontainer-stopevent", this.viewport_.appendChild(this.overlayContainerStopEvent_)), this.mapBrowserEventHandler_ = null, this.moveTolerance_ = e.moveTolerance, this.keyboardEventTarget_ = t.keyboardEventTarget, this.targetChangeHandlerKeys_ = null, this.targetElement_ = null, Bn || (this.resizeObserver_ = new ResizeObserver(() => this.updateSize())), this.controls = t.controls || (Bn ? new Qo() : Lc()), this.interactions = t.interactions || (Bn ? new Qo() : yl({ onFocusOnly: !0 })), this.overlays_ = t.overlays, this.overlayIdIndex_ = {}, this.renderer_ = null, this.postRenderFunctions_ = [], this.tileQueue_ = new cs(this.getTilePriority.bind(this), this.handleTileChange_.bind(this)), this.addChangeListener(as.LAYERGROUP, this.handleLayerGroupChanged_), this.addChangeListener(as.VIEW, this.handleViewChanged_), this.addChangeListener(as.SIZE, this.handleSizeChanged_), this.addChangeListener(as.TARGET, this.handleTargetChanged_), this.setProperties(t.values);
		let n = this;
		e.view && !(e.view instanceof _c) && e.view.then(function(e) {
			n.setView(new _c(e));
		}), this.controls.addEventListener(Yo.ADD, ((e) => {
			e.element.setMap(this);
		})), this.controls.addEventListener(Yo.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.interactions.addEventListener(Yo.ADD, ((e) => {
			e.element.setMap(this);
		})), this.interactions.addEventListener(Yo.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.overlays_.addEventListener(Yo.ADD, ((e) => {
			this.addOverlayInternal_(e.element);
		})), this.overlays_.addEventListener(Yo.REMOVE, ((e) => {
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
		ep(e.layer, this);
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
		let i = n.hitTolerance === void 0 ? 0 : n.hitTolerance, a = n.layerFilter === void 0 ? Ln : n.layerFilter, o = n.checkWrapped !== !1;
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
				n instanceof wl ? t(n.getLayers()) : e.push(n);
			});
		}
		return t(this.getLayers()), e;
	}
	hasFeatureAtPixel(e, t) {
		if (!this.frameState_ || !this.renderer_) return !1;
		let n = this.getCoordinateFromPixelInternal(e);
		t = t === void 0 ? {} : t;
		let r = t.layerFilter === void 0 ? Ln : t.layerFilter, i = t.hitTolerance === void 0 ? 0 : t.hitTolerance, a = t.checkWrapped !== !1;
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
		return this.get(as.TARGET);
	}
	getTargetElement() {
		return this.targetElement_;
	}
	getCoordinateFromPixel(e, t) {
		let n = On(this.getCoordinateFromPixelInternal(e), this.getView().getProjection());
		if (t?.wrapX && n) {
			let e = Gn() || this.getView().getProjection();
			or(n, e);
		}
		return n;
	}
	getCoordinateFromPixelInternal(e) {
		let t = this.frameState_;
		return t ? bn(t.pixelToCoordinateTransform, e.slice()) : null;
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
		return this.get(as.LAYERGROUP);
	}
	setLayers(e) {
		let t = this.getLayerGroup();
		if (e instanceof Qo) {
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
		this.renderComplete_ = (this.hasListener(is.LOADSTART) || this.hasListener(is.LOADEND) || this.hasListener(Tl.RENDERCOMPLETE)) && !this.tileQueue_.getTilesLoading() && !this.tileQueue_.getCount() && !this.getLoadingOrNotReady();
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
		let n = this.getView().getProjection(), r = Tn(e, n);
		return t?.wrapX && this.frameState_ && (r = Zn(r.slice(), n, this.frameState_.viewState.center[0])), this.getPixelFromCoordinateInternal(r);
	}
	getPixelFromCoordinateInternal(e) {
		let t = this.frameState_;
		return t ? bn(t.coordinateToPixelTransform, e.slice(0, 2)) : null;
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
		return this.get(as.SIZE);
	}
	getView() {
		return this.get(as.VIEW);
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
		return ls(this.frameState_, e, t, n, r);
	}
	handleBrowserEvent(e, t) {
		t ||= e.type;
		let n = new es(t, this, e);
		this.handleMapBrowserEvent(n);
	}
	handleCtrlKey_(e) {
		let t = e;
		this.ctrlKey_ = t.key === "Control" ? t.type === K.KEYDOWN : t.ctrlKey;
	}
	handleMapBrowserEvent(e) {
		if (e.originalEvent.ctrlKey === !1 && (this.ctrlKey_ = !1), e.ctrlKey = this.ctrlKey_, !this.frameState_) return;
		let t = e.originalEvent, n = t.type;
		if (n === ns.POINTERDOWN || n === K.WHEEL || n === K.KEYDOWN) {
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
			if (i && (i[us.ANIMATING] || i[us.INTERACTING])) {
				let t = Date.now() - e.time > 8;
				n = t ? 0 : 8, r = t ? 0 : 2;
			}
			if (t.getTilesLoading() < n) {
				let e = t.getCount();
				t.reprioritize(), t.getCount() < e && this.updateRenderComplete_(), t.loadMoreTiles(n, r);
			}
		}
		e && this.renderer_ && !e.animate && (this.renderComplete_ ? (this.hasListener(Tl.RENDERCOMPLETE) && this.renderer_.dispatchRenderEvent(Tl.RENDERCOMPLETE, e), this.loaded_ === !1 && (this.loaded_ = !0, this.dispatchEvent(new $o(is.LOADEND, this, e)))) : this.loaded_ === !0 && (this.loaded_ = !1, this.dispatchEvent(new $o(is.LOADSTART, this, e))));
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
			for (let t = 0, n = e.length; t < n; ++t) Wn(e[t]);
			this.targetChangeHandlerKeys_ = null;
			let t = this.getOwnerDocument();
			t.removeEventListener(K.KEYDOWN, this.boundHandleCtrlKey_, !0), t.removeEventListener(K.KEYUP, this.boundHandleCtrlKey_, !0), this.ctrlKey_ = !1, this.viewport_.removeEventListener(K.CONTEXTMENU, this.boundHandleBrowserEvent_), this.viewport_.removeEventListener(K.WHEEL, this.boundHandleBrowserEvent_), this.mapBrowserEventHandler_.dispose(), this.mapBrowserEventHandler_ = null, this.viewport_.remove();
		}
		if (this.targetElement_ && !ur(this.targetElement_)) {
			this.resizeObserver_?.unobserve(this.targetElement_);
			let e = this.targetElement_.getRootNode();
			e instanceof ShadowRoot && this.resizeObserver_.unobserve(e.host), this.setSize(void 0);
		}
		let e = this.getTarget(), t = typeof e == "string" ? document.getElementById(e) : e;
		if (this.targetElement_ = t, !t) this.renderer_ &&= (clearTimeout(this.postRenderTimeoutHandle_), this.postRenderTimeoutHandle_ = void 0, this.postRenderFunctions_.length = 0, this.renderer_.dispose(), null), this.animationDelayKey_ &&= (cancelAnimationFrame(this.animationDelayKey_), void 0);
		else {
			if (ur(t) || t.appendChild(this.viewport_), this.renderer_ ||= new Qf(this), !ur(t)) {
				this.mapBrowserEventHandler_ = new rs(this, this.moveTolerance_);
				for (let e in ts) this.mapBrowserEventHandler_.addEventListener(ts[e], this.handleMapBrowserEvent.bind(this));
				this.viewport_.addEventListener(K.CONTEXTMENU, this.boundHandleBrowserEvent_, !1), this.viewport_.addEventListener(K.WHEEL, this.boundHandleBrowserEvent_, Qn ? { passive: !1 } : !1);
				let e = this.getOwnerDocument();
				e.addEventListener(K.KEYDOWN, this.boundHandleCtrlKey_, !0), e.addEventListener(K.KEYUP, this.boundHandleCtrlKey_, !0);
				let n;
				if (this.keyboardEventTarget_) n = this.keyboardEventTarget_;
				else {
					let e = t.getRootNode();
					n = e instanceof ShadowRoot ? e.host : t;
				}
				if (this.targetChangeHandlerKeys_ = [W(n, K.KEYDOWN, this.handleBrowserEvent, this), W(n, K.KEYPRESS, this.handleBrowserEvent, this)], !ur(t)) {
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
		this.viewPropertyListenerKey_ &&= (Wn(this.viewPropertyListenerKey_), null), this.viewChangeListenerKey_ &&= (Wn(this.viewChangeListenerKey_), null);
		let e = this.getView();
		e && (this.updateViewportSize_(this.getSize()), this.viewPropertyListenerKey_ = W(e, Nn.PROPERTYCHANGE, this.handleViewPropertyChanged_, this), this.viewChangeListenerKey_ = W(e, K.CHANGE, this.handleViewPropertyChanged_, this), e.resolveConstraints(0)), this.render();
	}
	handleLayerGroupChanged_() {
		this.layerGroupPropertyListenerKeys_ &&= (this.layerGroupPropertyListenerKeys_.forEach(Wn), null);
		let e = this.getLayerGroup();
		e && (this.handleLayerAdd_(new Sl("addlayer", e)), this.layerGroupPropertyListenerKeys_ = [
			W(e, Nn.PROPERTYCHANGE, this.render, this),
			W(e, K.CHANGE, this.render, this),
			W(e, "addlayer", this.handleLayerAdd_, this),
			W(e, "removelayer", this.handleLayerRemove_, this)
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
		$f(e.layer);
	}
	removeOverlay(e) {
		return this.getOverlays().remove(e);
	}
	renderFrame_(e) {
		let t = this.getSize(), n = this.getView(), r = this.frameState_, i = null;
		if (t !== void 0 && yr(t) && n && n.isDef()) {
			let r = n.getHints(this.frameState_ ? this.frameState_.viewHints : void 0), a = n.getState();
			if (i = {
				animate: !1,
				coordinateToPixelTransform: this.coordinateToPixelTransform_,
				declutter: null,
				extent: Ir(a.center, a.resolution, a.rotation, t),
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
				mapId: Rr(this),
				renderTargets: {}
			}, a.nextCenter && a.nextResolution) {
				let e = isNaN(a.nextRotation) ? a.rotation : a.nextRotation;
				i.nextExtent = Ir(a.nextCenter, a.nextResolution, e, t);
			}
		}
		this.frameState_ = i, this.renderer_.renderFrame(i), i && (i.animate && this.render(), Array.prototype.push.apply(this.postRenderFunctions_, i.postRenderFunctions), r && (this.previousExtent_ && (Lr(this.previousExtent_) || qr(i.extent, this.previousExtent_)) || (this.dispatchEvent(new $o(is.MOVESTART, this, r)), this.previousExtent_ = Kr(this.previousExtent_))), this.previousExtent_ && !i.viewHints[us.ANIMATING] && !i.viewHints[us.INTERACTING] && !qr(i.extent, this.previousExtent_) && (this.dispatchEvent(new $o(is.MOVEEND, this, i)), Jr(i.extent, this.previousExtent_))), this.dispatchEvent(new $o(is.POSTRENDER, this, i)), this.updateRenderComplete_(), this.postRenderTimeoutHandle_ ||= setTimeout(() => {
			this.postRenderTimeoutHandle_ = void 0, this.handlePostRender();
		}, 0);
	}
	setLayerGroup(e) {
		let t = this.getLayerGroup();
		t && this.handleLayerRemove_(new Sl("removelayer", t)), this.set(as.LAYERGROUP, e);
	}
	setSize(e) {
		this.set(as.SIZE, e);
	}
	setTarget(e) {
		this.set(as.TARGET, e);
	}
	setView(e) {
		if (!e || e instanceof _c) {
			this.set(as.VIEW, e);
			return;
		}
		this.set(as.VIEW, new _c());
		let t = this;
		e.then(function(e) {
			t.setView(new _c(e));
		});
	}
	updateSize() {
		let e = this.getTargetElement(), t;
		if (e) {
			let n, r;
			if (ur(e)) {
				let t = e.getContext("2d").getTransform();
				n = e.width / t.a, r = e.height / t.d;
			} else {
				let t = getComputedStyle(e);
				n = e.offsetWidth - parseFloat(t.borderLeftWidth) - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight) - parseFloat(t.borderRightWidth), r = e.offsetHeight - parseFloat(t.borderTopWidth) - parseFloat(t.paddingTop) - parseFloat(t.paddingBottom) - parseFloat(t.borderBottomWidth);
			}
			!isNaN(n) && !isNaN(r) && (t = [Math.max(0, n), Math.max(0, r)], !yr(t) && (e.offsetWidth || e.offsetHeight || e.getClientRects().length) && jn("No map visible because the map container's width or height are 0."));
		}
		let n = this.getSize();
		!t || n && En(t, n) || (this.updateViewportSize_(t), this.setSize(t));
	}
	updateViewportSize_(e) {
		let t = this.getView();
		t && t.setViewportSize(e);
	}
};
function np(e) {
	let t = null;
	e.keyboardEventTarget !== void 0 && (t = typeof e.keyboardEventTarget == "string" ? document.getElementById(e.keyboardEventTarget) : e.keyboardEventTarget);
	let n = {}, r = e.layers && typeof e.layers.getLayers == "function" ? e.layers : new wl({ layers: e.layers });
	n[as.LAYERGROUP] = r, n[as.TARGET] = e.target, n[as.VIEW] = e.view instanceof _c ? e.view : new _c();
	let i;
	e.controls !== void 0 && (Array.isArray(e.controls) ? i = new Qo(e.controls.slice()) : (rr(typeof e.controls.getArray == "function", "Expected `controls` to be an array or an `ol/Collection.js`"), i = e.controls));
	let a;
	e.interactions !== void 0 && (Array.isArray(e.interactions) ? a = new Qo(e.interactions.slice()) : (rr(typeof e.interactions.getArray == "function", "Expected `interactions` to be an array or an `ol/Collection.js`"), a = e.interactions));
	let o;
	return e.overlays === void 0 ? o = new Qo() : Array.isArray(e.overlays) ? o = new Qo(e.overlays.slice()) : (rr(typeof e.overlays.getArray == "function", "Expected `overlays` to be an array or an `ol/Collection.js`"), o = e.overlays), {
		controls: i,
		interactions: a,
		keyboardEventTarget: t,
		overlays: o,
		values: n
	};
}
// node_modules/ol/Overlay.js
var rp = {
	ELEMENT: "element",
	MAP: "map",
	OFFSET: "offset",
	POSITION: "position",
	POSITIONING: "positioning"
}, ip = class extends xn {
	constructor(e) {
		super(), this.on, this.once, this.un, this.options = e, this.id = e.id, this.insertFirst = e.insertFirst === void 0 || e.insertFirst, this.stopEvent = e.stopEvent === void 0 || e.stopEvent, this.element = document.createElement("div"), this.element.className = e.className === void 0 ? "ol-overlay-container " + Tc : e.className, this.element.style.position = "absolute", this.element.style.pointerEvents = "auto", this.autoPan = e.autoPan === !0 ? {} : e.autoPan || void 0, this.rendered = {
			transform_: "",
			visible: !0
		}, this.mapPostrenderListenerKey = null, this.addChangeListener(rp.ELEMENT, this.handleElementChanged), this.addChangeListener(rp.MAP, this.handleMapChanged), this.addChangeListener(rp.OFFSET, this.handleOffsetChanged), this.addChangeListener(rp.POSITION, this.handlePositionChanged), this.addChangeListener(rp.POSITIONING, this.handlePositioningChanged), e.element !== void 0 && this.setElement(e.element), this.setOffset(e.offset === void 0 ? [0, 0] : e.offset), this.setPositioning(e.positioning || "top-left"), e.position !== void 0 && this.setPosition(e.position);
	}
	getElement() {
		return this.get(rp.ELEMENT);
	}
	getId() {
		return this.id;
	}
	getMap() {
		return this.get(rp.MAP) || null;
	}
	getOffset() {
		return this.get(rp.OFFSET);
	}
	getPosition() {
		return this.get(rp.POSITION);
	}
	getPositioning() {
		return this.get(rp.POSITIONING);
	}
	handleElementChanged() {
		gr(this.element);
		let e = this.getElement();
		e && this.element.appendChild(e);
	}
	handleMapChanged() {
		this.mapPostrenderListenerKey &&= (this.element?.remove(), Wn(this.mapPostrenderListenerKey), null);
		let e = this.getMap();
		if (e) {
			this.mapPostrenderListenerKey = W(e, is.POSTRENDER, this.render, this), this.updatePixelPosition();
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
		this.set(rp.ELEMENT, e);
	}
	setMap(e) {
		this.set(rp.MAP, e);
	}
	setOffset(e) {
		this.set(rp.OFFSET, e);
	}
	setPosition(e) {
		this.set(rp.POSITION, e);
	}
	performAutoPan() {
		this.autoPan && this.panIntoView(this.autoPan);
	}
	panIntoView(e) {
		let t = this.getMap();
		if (!t || !t.getTargetElement() || !this.get(rp.POSITION)) return;
		let n = t.getSize(), r = this.getElement();
		if (!n || !r) return;
		let i = t.getTargetElement();
		if (!i) return;
		let a = this.getRect(i, n), o = this.getRect(r, [er(r), Tr(r)]);
		e ||= {};
		let s = e.margin === void 0 ? 20 : e.margin;
		if (!Zr(a, o)) {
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
		this.set(rp.POSITIONING, e);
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
}, ap = new Mn({
	code: "trpg-scene",
	units: "pixels"
}), op = (e) => [e.x, -e.y], sp = (e) => ({
	x: e[0],
	y: -e[1]
}), cp = (e) => [
	e.minX,
	-e.maxY,
	e.maxX,
	-e.minY
], lp = 250, up = (e) => new _c({
	projection: ap,
	center: e.center ?? [0, 0],
	resolution: e.resolution ?? 1,
	enableRotation: !1,
	constrainResolution: !1,
	smoothResolutionConstraint: !1,
	minResolution: 2 ** -(e.max ?? 20),
	maxResolution: 2 ** -(e.min ?? -20),
	...e.within ? {
		extent: cp(e.within),
		constrainOnlyCenter: !0,
		smoothExtentConstraint: !0
	} : {}
});
function dp(e, t) {
	e.tabIndex = 0;
	let n = new tp({
		target: e,
		keyboardEventTarget: e,
		controls: [],
		view: up({}),
		moveTolerance: 3,
		interactions: yl({
			altShiftDragRotate: !1,
			pinchRotate: !1,
			doubleClickZoom: !1,
			mouseWheelZoom: !1,
			shiftDragZoom: !1,
			dragPan: !1,
			keyboard: !1
		})
	}), r = new rl({ kinetic: new Jo(-.005, .05, 100) });
	n.addInteraction(r), n.addInteraction(new dl({ condition: (e) => t() && Yc(e) && !Ep() })), n.addInteraction(new fl({ condition: (e) => t() && !e.originalEvent.ctrlKey && !e.originalEvent.metaKey }));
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
	}, p = () => -Math.log2(d().getResolution() ?? 1), m = () => sp(d().getCenter() ?? [0, 0]), h = () => {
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
			...e.center ? { center: op(e.center) } : {},
			...e.zoom === void 0 ? {} : { resolution: 2 ** -g(e.zoom) },
			...e.anchor ? { anchor: op(e.anchor) } : {}
		};
		n.cancelAnimations(), t ? n.animate({
			...r,
			duration: lp
		}) : (r.resolution && e.anchor ? n.adjustResolution(r.resolution / n.getResolution(), op(e.anchor)) : r.resolution && n.setResolution(r.resolution), r.center && n.setCenter(r.center));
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
		n.setView(up({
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
	function E(e) {
		e !== c && (c = e, l && s !== Math.max(u.max, c) && T(l, u));
	}
	let D = /* @__PURE__ */ new Set(), O = /* @__PURE__ */ new Set(), k = null;
	n.on("click", (e) => {
		let t = e, [n, r] = t.pixel, i = Date.now(), a = t.originalEvent.pointerType === "touch" ? 20 : 6, o = !!k && i - k.t < 450 && Math.hypot(k.x - n, k.y - r) < a;
		k = o ? null : {
			x: n,
			y: r,
			t: i
		};
		for (let e of D) if (e(t, o) === !0) return;
		if (o) for (let e of O) e(t);
	});
	let ee = 0, te = null, ne = 0, A, re = /* @__PURE__ */ new Set(), j = (e) => {
		e.preventDefault();
		for (let e of re) e();
		ee += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 10 : 1), te = y(e), A ? clearTimeout(A) : d().beginInteraction(), A = setTimeout(() => {
			A = void 0, d().getInteracting() && d().endInteraction(0);
		}, 120), ne ||= requestAnimationFrame(() => {
			ne = 0;
			let e = p() - ee * .0015 / Math.LN2;
			ee = 0, te && S({
				zoom: e,
				anchor: v(te)
			}, !1);
		});
	};
	e.addEventListener("wheel", j, { passive: !1 });
	let ie = (e) => (t) => (e.add(t), () => {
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
		reach: E,
		minZoom: () => o,
		maxZoom: () => s,
		onMove: ie(i),
		onRest: ie(a),
		onWheel: ie(re),
		onClick: ie(D),
		onDouble: ie(O),
		pointOf: (e) => sp(e.coordinate),
		panning: (e) => {
			r.setActive(e);
		},
		destroy: () => {
			cancelAnimationFrame(ne), clearTimeout(A), D.clear(), O.clear(), e.removeEventListener("wheel", j), i.clear(), a.clear(), n.setTarget(void 0), n.dispose();
		}
	};
}
function fp(e, t, n) {
	let r = e;
	return e instanceof HTMLCanvasElement && (r = document.createElement("div"), r.className = "mn-paint", r.style.cssText = "inset:0;pointer-events:none", e.style.position = "absolute", r.append(e)), r.style.position = "absolute", new El({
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
function pp(e, t, n) {
	let r = document.createElement("canvas"), i = r.getContext("2d");
	return r.className = e, r.style.cssText = "left:0;top:0;pointer-events:none", fp(r, t, (e) => {
		let t = window.devicePixelRatio || 1, a = Math.round(e.w * t), o = Math.round(e.h * t);
		(r.width !== a || r.height !== o) && (r.width = a, r.height = o), r.style.width = `${e.w}px`, r.style.height = `${e.h}px`, i.save();
		try {
			i.setTransform(t, 0, 0, t, 0, 0), i.clearRect(0, 0, e.w, e.h), n(i, e);
		} finally {
			i.restore();
		}
	});
}
var mp = {
	base: 0,
	tiles: 100,
	objects: 150,
	light: 160,
	head: 170,
	marks: 180,
	grid: 200,
	templates: 260,
	features: 300,
	ring: 400,
	select: 410,
	pulse: 420,
	labels: 430,
	tools: 440,
	handles: 450
};
function hp(e, t, n, r) {
	let i = new ip({
		element: t,
		position: op(n),
		offset: r,
		stopEvent: !0
	});
	return e.map.addOverlay(i), {
		move: (e) => i.setPosition(op(e)),
		remove: () => {
			e.map.removeOverlay(i);
		}
	};
}
function gp(e, t, n) {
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
var _p = V(null), vp = V(null);
function yp(e, t, n) {
	if (e.button > 0) return;
	let r = vp.value, i = d(), a = Ot(), o = Sy(), s = {
		x: e.clientX,
		y: e.clientY
	}, c = !1, l = null, u = null, f = (e) => {
		if (!r) return !1;
		let t = r.host.getBoundingClientRect();
		return e.clientX >= t.left && e.clientX <= t.right && e.clientY >= t.top && e.clientY <= t.bottom;
	}, p = () => {
		l?.remove(), l = null, u = null;
	};
	function m(e) {
		let n = i.current;
		if (!r || !n || !f(e)) {
			p();
			return;
		}
		let s = r.fromScreen(r.rel(e)), c = {
			width: t.size,
			height: t.size
		}, d = S({
			x: 0,
			y: 0,
			...c
		}, Ye(n)), m = a.placeAt(n._id, s, c, o.snapFor(e.altKey)), h = rt(n), g = {
			x: m.x - h.x,
			y: m.y - h.y
		}, _ = 2 ** r.zoom();
		l || (u = document.createElement("div"), u.className = "mn-tok-ghost", u.dataset.testid = "map-token-ghost", u.textContent = [...t.label][0] ?? "", l = hp(r, u, g, [0, 0]), (u.parentElement ?? u).style.pointerEvents = "none"), u.style.width = `${d.width * _}px`, u.style.height = `${d.height * _}px`, l.move(g);
	}
	let h = (t) => {
		t.pointerId === e.pointerId && (!c && (e.pointerType === "touch" || Math.hypot(t.clientX - s.x, t.clientY - s.y) < 6) || (c = !0, t.preventDefault(), m(t)));
	}, g = (i) => {
		if (!(i && i.pointerId !== e.pointerId)) {
			if (window.removeEventListener("pointermove", h), window.removeEventListener("pointerup", g), window.removeEventListener("pointercancel", g), window.removeEventListener("keydown", _, !0), p(), c) {
				let e = (e) => {
					e.stopPropagation(), e.preventDefault();
				};
				window.addEventListener("click", e, {
					capture: !0,
					once: !0
				}), setTimeout(() => window.removeEventListener("click", e, !0), 0);
			}
			i && i.type === "pointerup" && (c ? r && f(i) && t.run(r.fromScreen(r.rel(i)), o.snapFor(i.altKey)) : Math.hypot(i.clientX - s.x, i.clientY - s.y) < 6 && n());
		}
	}, _ = (e) => {
		e.key === "Escape" && (e.stopPropagation(), e.preventDefault(), g());
	};
	window.addEventListener("pointermove", h), window.addEventListener("pointerup", g), window.addEventListener("pointercancel", g), window.addEventListener("keydown", _, !0);
}
// src/ui/map-next/token/ruler.ts
var bp = V([]), xp = V(!1), Sp = V(!1), Cp = V(null);
function wp(e, t) {
	let n = nn(e.units), r = n ? "尺" : e.units, i = [];
	e.distance !== null && i.push(e.mode && n ? `${e.mode.id === t ? "" : `${e.mode.label} `}${e.distance}/${e.mode.feet} ${r}` : `${e.distance} ${r}`), e.band === "dash" && i.push("需疾走"), e.band === "over" && i.push("超步速"), e.cost && e.cost.extra > 0 && i.push("含困难地形"), e.cost?.vault && i.push("含翻越");
	let a = (e.previewPath ?? e.path).at(-1)?.up ?? 0;
	return a && i.push(`${a > 0 ? "升" : "降"} ${Math.abs(a)}`), e.doorsToOpen && e.doorsToOpen > 0 && i.push(`要开 ${e.doorsToOpen} 扇门`), {
		path: e.path,
		want: e.want,
		band: e.band,
		blocked: !!e.by,
		label: i.join(" · "),
		...e.previewPath ? {
			previewPath: e.previewPath,
			previewTail: e.previewTail
		} : {},
		...e.doorsToOpen ? { doorsToOpen: e.doorsToOpen } : {}
	};
}
function Tp(e, t, n) {
	let r = !1, i = (r) => {
		r.code === "Space" ? (r.preventDefault(), r.stopPropagation(), r.repeat || e()) : r.key === "Backspace" ? (r.preventDefault(), r.stopPropagation(), t()) : !n || r.code !== "KeyE" && r.code !== "KeyQ" || r.ctrlKey || r.metaKey || (r.preventDefault(), r.stopPropagation(), n(r.code === "KeyE" ? 1 : -1, r.shiftKey));
	}, a = (t) => {
		let n = !!(t.buttons & 2);
		n && !r && e(), r = n;
	}, o = (e) => {
		e.preventDefault(), e.stopPropagation();
	};
	return window.addEventListener("keydown", i, !0), window.addEventListener("pointermove", a, !0), window.addEventListener("contextmenu", o, !0), xp.value = !0, () => {
		window.removeEventListener("keydown", i, !0), window.removeEventListener("pointermove", a, !0), setTimeout(() => {
			window.removeEventListener("contextmenu", o, !0), xp.value = !1;
		}, 50);
	};
}
// src/ui/map-next/token/keyboard-walk.ts
function Ep() {
	let e = d(), t = Ot();
	if (e.readOnly || !e.current || e.local?.ui.tool || _p.value || Cp.value) return null;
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
	return e.selected?.kind === "party" && qo().style === "tactical" ? {
		kind: "party",
		who: e.focused.who
	} : null;
}
var Dp = {
	KeyW: [0, -1],
	ArrowUp: [0, -1],
	KeyS: [0, 1],
	ArrowDown: [0, 1],
	KeyA: [-1, 0],
	ArrowLeft: [-1, 0],
	KeyD: [1, 0],
	ArrowRight: [1, 0]
};
function Op(e, t, [n, r]) {
	let i = e ? kt(e) : 50;
	if (!e || !Nt(e)) return {
		x: t.x + n * i,
		y: t.y + r * i
	};
	let a = e.type === 2 || e.type === 3, o = Et(e, t), s = i * Math.sqrt(3) / 2;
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
function kp(e) {
	let t = vp.value;
	if (!t) return;
	let n = t.toScreen(e), { w: r, h: i } = t.size();
	(n.x < r * .15 || n.x > r * .85 || n.y < i * .15 || n.y > i * .85) && d().focusOn(e);
}
var Ap;
async function jp(e, t) {
	let n = d(), r = qo(), i = Ot();
	if (!await r.rise(e, t)) return;
	let a = i.spot(n.current._id, e[0])?.token;
	if (!a) return;
	let o = i.centreOf(n.current._id, a), s = r.aboveOf(a), c = n.gridOn?.units === "ft" || !n.gridOn ? "尺" : n.gridOn.units, l = s ? `${s > 0 ? "升到" : "降到"} ${Math.abs(s)} ${c}` : "回到地面";
	bp.value = [{
		path: [o],
		want: o,
		band: null,
		blocked: !1,
		label: l
	}], clearTimeout(Ap), Ap = setTimeout(() => {
		bp.value = [];
	}, 1400);
}
var Mp = Promise.resolve(), Np = 0;
function Pp(e) {
	if ((e.code === "KeyE" || e.code === "KeyQ") && !e.ctrlKey && !e.metaKey && !e.altKey) {
		let t = Ep();
		if (t?.kind !== "tokens") return !1;
		let n = (e.shiftKey ? 1 : qo().heightStep) * (e.code === "KeyE" ? 1 : -1);
		return Mp = Mp.then(() => jp(t.ids, n)), !0;
	}
	let t = Dp[e.code];
	if (!t || e.ctrlKey || e.metaKey || !Ep()) return !1;
	if (Np > 1) return !0;
	Np++;
	let n = e.altKey;
	return Mp = Mp.then(async () => {
		let e = d(), r = qo(), i = Ot(), a = Ep(), o = e.gridOn;
		if (!a) return;
		let s = {
			tactical: r.style === "tactical" && !n,
			snap: !!o,
			route: !1
		};
		if (a.kind === "party") {
			let e = i.stateOfTeam(a.who).marker?.point;
			if (e) {
				await r.moveTeam(a.who, [Op(o, e, t)], s);
				let n = i.stateOfTeam(a.who).marker?.point;
				n && kp(n);
			}
			return;
		}
		let c = a.ids.flatMap((n) => {
			let r = i.spot(e.current._id, n)?.token;
			return r ? [{
				id: n,
				points: [Op(o, i.centreOf(e.current._id, r), t)]
			}] : [];
		}), l = await r.moveTokens(c, s);
		l?.actors[0] && kp(l.actors[0].to.at);
	}).finally(() => {
		Np--;
	}), !0;
}
// src/ui/map-next/LossList.vue?vue&type=script&setup=true&lang.ts
var Fp = {
	class: "mn-loss",
	"data-testid": "loss-list"
}, Ip = {
	key: 0,
	class: "trpg-field__err",
	role: "alert"
}, Lp = {
	key: 1,
	class: "trpg-field__hint",
	role: "status"
}, Rp = {
	key: 3,
	class: "trpg-field__hint mn-loss__names",
	"data-testid": "loss-note-names"
}, zp = /* @__PURE__ */ pn({
	__name: "LossList",
	props: /*@__PURE__*/ bt({
		what: {},
		loss: {}
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: /*@__PURE__*/ bt(["ready"], ["update:modelValue"]),
	setup(e, { emit: r }) {
		let i = e, a = C(e, "modelValue"), o = r, s = d(), c = M(null), l = g(() => i.loss ?? c.value), u = M(""), f = 0;
		N(() => JSON.stringify(i.what), async () => {
			let e = ++f;
			if (c.value = null, u.value = "", i.loss) o("ready", !0);
			else {
				o("ready", !1);
				try {
					let t = await s.deletionLoss(i.what);
					e === f && (c.value = t, o("ready", !0));
				} catch (t) {
					e === f && (u.value = t instanceof Error ? t.message : String(t), o("ready", !0));
				}
			}
		}, { immediate: !0 });
		let p = g(() => "table" in i.what), m = g(() => !("refs" in i.what) && !p.value), h = g(() => l.value?.notes.filter((e) => !e.elsewhere) ?? []), _ = (e) => e.map((e) => `《${e.name || "没有名字的笔记"}》`).join(""), v = (e) => e.toLocaleString("en-US"), y = g(() => {
			let e = l.value;
			if (!e) return [];
			let t = [];
			return m.value && e.places && !("file" in i.what && i.what.all) && t.push(`图上的 ${v(e.places)} 个地点一起删掉。`), m.value && e.tables.length && t.push(`跟这张图一起导入的表一起删掉：${e.tables.map((e) => e.name).join("、")}。`), p.value && e.tables.length > 1 && t.push(`这几张表在同一份文件里，一起删掉：${e.tables.map((e) => e.name).join("、")}。`), e.extras && t.push("包内其余资料（角色、物品等原样存着的记录）一起删掉。"), e.rels && t.push(`${v(e.rels)} 条关联自动断开。`), e.tableNotes.length && t.push(p.value ? `有 ${e.tableNotes.length} 篇笔记放着它，那一块会一起去掉，笔记里你写的字不动。` : `笔记${_(e.tableNotes)}里放着这些表，只去掉那一块，字不动。`), t;
		});
		return (e, r) => (H(), t("div", Fp, [
			u.value ? (H(), t("p", Ip, [j(Tt, {
				name: "warning",
				size: 14
			}), O("数不出会影响什么：" + L(u.value), 1)])) : l.value ? vt("", !0) : (H(), t("p", Lp, "正在数会影响什么…")),
			(H(!0), t(ot, null, n(y.value, (e) => (H(), t("p", {
				key: e,
				class: "mn-remove__keep"
			}, L(e), 1))), 128)),
			h.value.length ? (H(), se(Kt, {
				key: 2,
				modelValue: a.value,
				"onUpdate:modelValue": r[0] ||= (e) => a.value = e,
				class: "mn-form__check",
				"data-testid": "loss-notes"
			}, {
				default: Bt(() => [O("上面的 " + L(h.value.length) + " 篇笔记也删掉", 1)]),
				_: 1
			}, 8, ["modelValue"])) : vt("", !0),
			h.value.length && m.value ? (H(), t("p", Rp, "挂在要删的东西上的：" + L(_(h.value)), 1)) : vt("", !0)
		]));
	}
}), Bp = {
	key: 0,
	class: "trpg-field__err mn-form__fail",
	role: "alert",
	"data-testid": "confirm-failure"
}, Vp = {
	key: 1,
	"data-testid": "loss-also"
}, Hp = { class: "mn-form__actions" }, Up = ["disabled"], Wp = /* @__PURE__ */ pn({
	__name: "LossConfirm",
	props: {
		what: {},
		yes: {},
		run: { type: Function },
		also: {}
	},
	setup(e) {
		let n = e, r = ne(), i = M(""), a = M(!1), o = M(!1), s = M(!1);
		async function c() {
			if (!a.value && o.value) {
				a.value = !0, i.value = "";
				try {
					await n.run(s.value), r.done();
				} catch (e) {
					i.value = e instanceof Error ? e.message : String(e);
				} finally {
					a.value = !1;
				}
			}
		}
		return (n, l) => (H(), t("form", {
			class: "mn-form",
			"data-testid": "loss-confirm",
			novalidate: "",
			onSubmit: Zt(c, ["prevent"])
		}, [
			i.value ? (H(), t("p", Bp, [j(Tt, {
				name: "warning",
				size: 14
			}), O("没有成功：" + L(i.value), 1)])) : vt("", !0),
			e.also ? (H(), t("p", Vp, L(e.also), 1)) : vt("", !0),
			j(zp, {
				modelValue: s.value,
				"onUpdate:modelValue": l[0] ||= (e) => s.value = e,
				what: e.what,
				onReady: l[1] ||= (e) => o.value = e
			}, null, 8, ["modelValue", "what"]),
			l[3] ||= p("p", { class: "trpg-field__hint" }, "删完可以撤销。", -1),
			p("div", Hp, [p("button", {
				class: "trpg-btn trpg-btn--danger",
				type: "submit",
				disabled: a.value || !o.value,
				"data-testid": "confirm-yes"
			}, L(e.yes), 9, Up), p("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				"data-testid": "confirm-no",
				onClick: l[2] ||= (e) => me(r).done()
			}, "取消")])
		], 32));
	}
});
// src/ui/map-next/delete-asking.ts
async function Gp(e, t, n) {
	return (await d().deletionLoss({ refs: e })).notes.some((e) => !e.elsewhere) ? (ne().open({
		key: "delete-asking",
		title: t,
		component: ve(Wp),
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
var Kp = [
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
], qp = (e) => Kp.find((t) => t.id === e), Jp = "general", Yp = Kp.map((e) => e.id), Xp = [{
	id: Jp,
	name: "通用",
	tools: [...Yp],
	builtin: !0
}, {
	id: "all",
	name: "全部工具",
	tools: [...Yp],
	builtin: !0
}], Zp = [
	"通用",
	"全部工具",
	"跑团",
	"改图"
], Qp = "每个工具集至少保留 1 个工具", $p = () => ({
	activeToolSetId: Jp,
	customToolSets: []
}), em = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function tm(e) {
	let t = $p();
	if (!em(e)) return t;
	let n = /* @__PURE__ */ new Set();
	if (Array.isArray(e.customToolSets)) for (let r of e.customToolSets) {
		if (!em(r) || typeof r.id != "string" || !r.id.startsWith("custom:") || typeof r.name != "string" || n.has(r.id)) continue;
		let e = r.name.trim();
		if (!e || e.length > 20 || Zp.includes(e) || t.customToolSets.some((t) => t.name === e)) continue;
		let i = Array.isArray(r.tools) ? r.tools.map((e) => e === "walls" ? "draw" : e).filter((e) => Yp.includes(e)) : [], a = i.filter((e, t) => i.indexOf(e) === t);
		a.length && (n.add(r.id), t.customToolSets.push({
			id: r.id,
			name: e,
			tools: a
		}));
	}
	return typeof e.activeToolSetId == "string" && [...Xp, ...t.customToolSets].some((t) => t.id === e.activeToolSetId) && (t.activeToolSetId = e.activeToolSetId), t;
}
var nm = (e) => [...Xp.map((e) => ({
	...e,
	tools: [...e.tools]
})), ...e.customToolSets], rm = (e, t) => nm(e).find((e) => e.id === t) ?? nm(e)[0];
function im(e, t, n) {
	let r = t.trim();
	return r ? r.length > 20 ? "名称最多 20 个字" : Zp.includes(r) || e.customToolSets.some((e) => e.id !== n && e.name === r) ? "已有同名工具集，请换个名称" : "" : "工具集名称不能为空";
}
var am = 0, om = () => `custom:${Date.now().toString(36)}${(am++).toString(36)}`;
function sm(e, t, n = [...Yp]) {
	let r = im(e, t);
	if (r) throw Error(r);
	let i = {
		id: om(),
		name: t.trim(),
		tools: n.length ? [...n] : [...Yp]
	};
	return {
		activeToolSetId: i.id,
		customToolSets: [...e.customToolSets, i]
	};
}
function cm(e, t, n) {
	let r = im(e, n, t);
	if (r) throw Error(r);
	return {
		...e,
		customToolSets: e.customToolSets.map((e) => e.id === t ? {
			...e,
			name: n.trim()
		} : e)
	};
}
function lm(e, t) {
	let n = rm(e, t), r = `${n.name} 副本`.slice(0, 20), i = r, a = 2;
	for (; im(e, i);) i = `${r.slice(0, 20 - String(a).length - 1)} ${a++}`;
	return sm(e, i, n.tools);
}
function um(e, t) {
	return {
		customToolSets: e.customToolSets.filter((e) => e.id !== t),
		activeToolSetId: e.activeToolSetId === t ? Jp : e.activeToolSetId
	};
}
function dm(e, t, n) {
	let r = e.customToolSets.find((e) => e.id === t);
	if (!r) return {
		prefs: e,
		error: ""
	};
	let i = r.tools.includes(n);
	if (i && r.tools.length <= 1) return {
		prefs: e,
		error: Qp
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
function fm(e, t, n, r) {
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
var pm = "trpg-assistant:map-tools-v1", mm = "trpg-assistant:map-scene-local-v1", hm = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function gm(e) {
	try {
		return typeof localStorage > "u" ? null : JSON.parse(localStorage.getItem(e) ?? "null");
	} catch (e) {
		return console.warn("[trpg-assistant] 读取地图本机偏好失败", e), null;
	}
}
function _m(e, t) {
	try {
		typeof localStorage < "u" && localStorage.setItem(e, JSON.stringify(t));
	} catch (e) {
		console.warn("[trpg-assistant] 保存地图本机偏好失败", e);
	}
}
var vm = y(tm(gm(pm)));
function ym(e) {
	vm.activeToolSetId = e.activeToolSetId, vm.customToolSets = e.customToolSets;
}
N(vm, () => _m(pm, {
	activeToolSetId: vm.activeToolSetId,
	customToolSets: vm.customToolSets
}), { deep: !0 });
function bm() {
	let e = gm(mm), t = {};
	if (hm(e) && hm(e.grid)) for (let [n, r] of Object.entries(e.grid)) typeof r == "boolean" && (t[n] = r);
	return t;
}
var xm = y(bm());
N(xm, () => _m(mm, { grid: xm }), { deep: !0 });
var Sm = (e, t) => {
	xm[e] = t;
}, Cm = (e) => {
	delete xm[e];
}, wm = "trpg-assistant:map-light-v1", Tm = gm(wm), Em = y({
	on: !(hm(Tm) && Tm.on === !1),
	baked: hm(Tm) && Tm.baked === !0,
	quality: hm(Tm) && (Tm.quality === "saver" || Tm.quality === "high") ? Tm.quality : "balanced"
});
N(Em, () => _m(wm, {
	on: Em.on,
	baked: Em.baked,
	quality: Em.quality
}), { deep: !0 });
var Dm = "trpg-assistant:map-light-range-v1", Om = gm(Dm), km = (e) => typeof e == "number" && Number.isFinite(e) && e >= 0 && e < 1e5, Am = y({ last: hm(Om) && km(Om.bright) && km(Om.dim) ? {
	bright: Om.bright,
	dim: Om.dim
} : null });
function jm(e) {
	Am.last = e, _m(Dm, e);
}
var Mm = y({
	unsupported: !1,
	failed: "",
	lowered: null,
	scene: ""
});
function Nm(e) {
	Mm.scene !== e && Object.assign(Mm, {
		scene: e,
		failed: "",
		lowered: null
	});
}
var Pm = (e) => e?.baked ? "baked" : "on", Fm = (e) => Mm.unsupported ? "这台设备画不出光影" : Mm.failed === e ? "这张图画不出光影" : "", Im = "添加底图或数据后可用", Lm = "插件在另一个窗口里已打开，这个窗口只能查看", Rm = ["插件在另一个窗口里已打开，", "这个窗口只能查看，不能新建或修改。"], zm = "添加底图或数据", Bm = "导入图片或地图文件，也可以粘贴在线地址", Vm = "尚未放置（暂无底图）", Hm = "尚未放置", Um = "当前地图还没有地点与数据", Wm = "放置队伍后可用", Gm = "添加地图", Km = "新建空白图，或导入地图与资料", qm = "当前战役还没有地图", Jm = "暂无地图", Ym = "暂无地图", Xm = "添加地图后查看", Zm = "添加底图后可用", Qm = "当前格式暂不支持画布显示", $m = "只读模式下无法画图（另一个窗口正在使用助手）", eh = "只读模式下无法校准网格（另一个窗口正在使用助手）", th = "添加底图后可画图", nh = "添加底图后可校准网格", rh = "当前地图未校准网格，无法开启吸附", ih = "已放弃未完成的绘制", ah = "已放弃未应用的网格调整", oh = (e, t) => t ? `已删除「${e}」· 它挂的笔记还在笔记目录里` : `已删除「${e}」`, sh = {
	cols: "整图列数",
	rows: "整图行数",
	size: "每格 px",
	shiftX: "偏移 X",
	shiftY: "偏移 Y",
	distance: "每格距离",
	units: "单位"
}, ch = "只读模式下无法放置队伍（另一个窗口正在使用助手）", lh = "只读模式下无法清除队伍位置（另一个窗口正在使用助手）", uh = "只读模式下无法移动队伍（另一个窗口正在使用助手）", dh = "只读模式下无法修改（另一个窗口正在使用助手）", fh = "只读模式下无法删除（另一个窗口正在使用助手）", ph = "点击地图放置队伍（按住 Alt 自由落点）", mh = "点击地图放置队伍", hh = "这张地图还没有要素图层", gh = "放置队伍后显示附近", _h = "附近范围内暂无地点，可调大范围", vh = (e) => `已筛选 ${e} 个类别，范围内暂无结果`, yh = (e) => `附近没有「${e}」`, bh = (e) => `${e}使用中 · 队伍位置暂不显示`, xh = "按名称排列中，先切到手动顺序", Sh = "这张图只有这一层：整张并进别的图用「并入其他地图作为一层…」，挪位置用「移到…」", Ch = "只有一层的图才能并成别的图的一层，可以先把其他层拆出去", wh = [
	"#8A3529",
	"#3A5A78",
	"#3E6B48",
	"#A6752B",
	"#6B4C7A",
	"#5B4B3E"
], Th = .12, Eh = (e, t) => typeof e.color == "string" && e.color ? e.color : wh[t % wh.length];
function Dh(e) {
	return new Map(e.map((e, t) => [e.id, Eh(e.style, t)]));
}
function Oh(e) {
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
function kh(e, t = Th, n = 200) {
	let r = Math.max(e.maxX - e.minX, n * .2), i = Math.max(e.maxY - e.minY, n * .2), a = Math.max(r, n), o = Math.max(i, n), s = (e.minX + e.maxX) / 2, c = (e.minY + e.maxY) / 2;
	return {
		minX: s - a / 2 - a * t,
		maxX: s + a / 2 + a * t,
		minY: c - o / 2 - o * t,
		maxY: c + o / 2 + o * t
	};
}
function Ah(e) {
	return e.type === "Polygon" ? [e.coordinates] : e.type === "MultiPolygon" ? e.coordinates : [];
}
var jh = {
	sm: 3.5,
	md: 5,
	lg: 7
}, Mh = "#F8F5EE";
function Nh(e) {
	return .6 + .4 * Math.min(1, Math.max(0, e) / .6);
}
var Ph = {
	sm: 2,
	md: 3.5,
	lg: 5.5
}, Fh = {
	pointSize: "sm",
	strokeWidth: "sm",
	fillOpacity: .15,
	strokeStyle: "solid",
	borderStyle: "solid"
};
function Ih(e, t, n) {
	return {
		radius: jh[t?.pointSize ?? Fh.pointSize],
		color: Mh,
		weight: 1.5,
		fillColor: t?.color ?? e,
		fillOpacity: 1,
		opacity: Math.max(.3, n)
	};
}
var Lh = {
	weight: 1,
	opacity: .6,
	fill: .01
};
function Rh(e, t, n, r = !1) {
	return r && !t?.strokeWidth ? {
		color: t?.color ?? e,
		weight: Lh.weight,
		opacity: Math.min(Lh.opacity, Math.max(.3, n)),
		...t?.strokeStyle === "dashed" ? { dashArray: "8 6" } : {}
	} : {
		color: t?.color ?? e,
		weight: Ph[t?.strokeWidth ?? Fh.strokeWidth],
		opacity: Math.min(.85, Math.max(.3, n)),
		...(t?.strokeStyle ?? Fh.strokeStyle) === "dashed" ? { dashArray: "8 6" } : {}
	};
}
function zh(e, t, n = !1) {
	let r = t?.color ?? e, i = t?.borderStyle ?? Fh.borderStyle, a = n && t?.fillOpacity === void 0;
	return {
		color: r,
		weight: a ? Lh.weight : 1.5,
		opacity: a ? Lh.opacity : .72,
		fillColor: r,
		fillOpacity: a ? Lh.fill : t?.fillOpacity ?? Fh.fillOpacity,
		...i === "dashed" ? { dashArray: "8 6" } : {},
		...i === "none" ? { stroke: !1 } : {}
	};
}
// src/ui/map-next/tool-draw.ts
var Bh = [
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
], Vh = [
	{
		mode: "select",
		label: "选择",
		icon: "cursor"
	},
	...Bh.map((e) => ({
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
], Hh = {
	point: 1,
	line: 2,
	area: 3
}, Uh = {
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
}, Wh = {
	point: "place",
	line: "custom",
	area: "custom"
}, Gh = {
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
}, Kh = "困难地形", qh = {
	point: [],
	line: ((e) => e.map((e) => ({
		name: ca.find((t) => t.id === e).label,
		layer: "custom",
		wall: e
	})))(ca.map((e) => e.id)),
	area: [
		{
			name: Kh,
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
}, Jh = (e) => [
	"common",
	"tactic",
	"custom"
].filter((t) => t !== "tactic" || qh[e].length > 0), Yh = (e, t, n) => t === "common" ? Uh[e] : t === "tactic" ? qh[e] : n.map((t) => ({
	name: t,
	layer: Wh[e]
})), Xh = (e, t) => Uh[e].find((e) => e.name === t)?.layer ?? Wh[e];
function Zh(e) {
	let t = e.trim();
	return t && [...t].length <= 16 ? t : null;
}
var Qh = (e) => e ? e.type === "Point" || e.type === "MultiPoint" ? "point" : e.type === "LineString" || e.type === "MultiLineString" ? "line" : e.type === "Polygon" || e.type === "MultiPolygon" ? "area" : null : null;
function $h(e, t) {
	let n = new Set(Uh[e].map((e) => e.name)), r = [];
	for (let i of t) i.kind === e && i.category && !n.has(i.category) && !(i.difficult && i.category === Kh) && !r.includes(i.category) && r.push(i.category);
	return r;
}
var eg = {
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
}, tg = (e) => eg[e].map((e) => wh[e]), ng = (e) => e === "point" ? {
	color: tg("point")[0],
	pointSize: "md"
} : e === "line" ? {
	color: tg("line")[0],
	strokeWidth: "md",
	strokeStyle: "solid"
} : {
	color: tg("area")[0],
	fillOpacity: .3,
	borderStyle: "solid"
}, rg = (e) => `新${e}`;
function ig(e, t) {
	let n = 0;
	for (let r of t) {
		let t = r.startsWith(`${e} `) && /^\d+$/.test(r.slice(e.length + 1)) ? Number(r.slice(e.length + 1)) : 0;
		t > n && (n = t);
	}
	return `${e} ${n + 1}`;
}
var ag = (e, t) => t >= Hh[e];
function og(e, t) {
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
function sg(e, t, n, r) {
	if (!n || r || !e || e.type === 0) return {
		pt: t,
		snapped: !1
	};
	let i = Ge(e, t, "vertex"), a = mt(e, Et(e, t));
	return {
		pt: Math.hypot(i.x - t.x, i.y - t.y) <= Math.hypot(a.x - t.x, a.y - t.y) ? i : a,
		snapped: !0
	};
}
var cg = (e, t) => e <= (t ? 18 : 12), lg = (e) => e === "door" || e === "secret" || e === "window";
function ug(e, t) {
	let n = y({
		continuous: {
			common: !1,
			tactic: !0,
			custom: !1
		},
		snapEnds: !0,
		height: null,
		side: "left",
		locked: !1
	}), r = V(null), i = M(""), a = (t) => {
		let n = e.current;
		n && (r.value = {
			owner: pt().owner?.ownerKey ?? "",
			scene: n._id,
			level: e.level?._id ?? null,
			preset: t
		});
	}, o = () => {
		r.value = null, i.value = "";
	};
	function s(r, i, a) {
		if (a.alt) return r;
		let o = n.snapEnds ? va(t().walls(), r, a.zoom, a.chain.slice(0, 1)) : null;
		if (o) return o;
		let s = a.grid ? e.gridOn : null;
		return s && s.type !== 0 && !(lg(i) && ya(t().walls(), r, 12 / a.zoom)) ? Ge(s, r, "vertex") : r;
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
function dg(e, t, n, r = (e) => new Worker(e, { type: "module" })) {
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
var fg = {
	x: 1,
	y: 1
};
function pg(e, t, n) {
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
function mg(e, t, n) {
	let { cos: r, sin: i, corner: a } = pg(t.width, t.height, n), o = (e.x - (n.offset?.x ?? 0)) / n.x + a.x - t.width / 2, s = (e.y - (n.offset?.y ?? 0)) / n.y + a.y - t.height / 2;
	return {
		x: t.width / 2 + r * o - i * s,
		y: t.height / 2 + i * o + r * s
	};
}
var hg = (e) => !!e && (e.gridType === "hex-horizontal" || e.gridType === "hex-vertical") && (e.confidence ?? 0) >= .3 && e.cellSize > 0;
function gg(e, t, n, r) {
	let i = e.gridType === "hex-vertical" ? r === 3 ? 3 : 2 : r === 5 ? 5 : 4, a = e.mapStretch ?? fg, o = i === 2 || i === 4 ? {
		i: 1,
		j: 1
	} : {
		i: 0,
		j: 0
	}, s = dt({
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
	}, o), c = mg({
		x: e.offsetX - s.x,
		y: e.offsetY - s.y
	}, t, a), l = n.width / t.width, u = n.height / t.height;
	return at(wt({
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
function _g(e, t, n, r, i = document.createElement("canvas")) {
	let a = Math.min(1, r / Math.max(t, n)), o = Math.max(1, Math.round(t * a)), s = Math.max(1, Math.round(n * a));
	i.width = o, i.height = s;
	let c = vg(i);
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
function vg(e) {
	return typeof OffscreenCanvas < "u" && e instanceof OffscreenCanvas, e.getContext("2d", { willReadFrequently: !0 });
}
// src/ui/map-next/grid-picture.ts
var yg = 2048;
async function bg(e) {
	let t = new Image();
	t.crossOrigin = "anonymous", t.src = e;
	try {
		await t.decode();
		let e = t.naturalWidth, n = t.naturalHeight;
		if (e < 64 || n < 64) return null;
		let r = _g(t, e, n, yg);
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
var xg = 2e3, Sg = [
	"尺",
	"米",
	"里",
	"公里",
	"格"
], Cg = {
	size: "请输入 10 到 2000 之间的整数",
	cells: "请输入 1 到 500 之间的数字",
	shift: "偏移量需为整数（单位：像素）",
	distance: "每格距离必须大于 0",
	units: "请填写距离单位（最多 6 字）"
}, wg = [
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
], Tg = (e) => wg.find((t) => t.id === e) ?? wg[0], Eg = (e) => wg[(wg.findIndex((t) => t.id === e) + 1) % wg.length].id, Dg = (e, t) => (e % t + t) % t, Og = (e) => e === 0 ? 0 : e, kg = (e) => Math.round(e * 10) / 10, Ag = (e) => Math.min(xg, Math.max(10, Math.round(e)));
function jg(e, t) {
	let n = Math.min(t.w, t.h);
	return n >= 4 * e ? 4 : n >= 2 * e ? 2 : 1;
}
var Mg = (e) => ({
	x: Og(Math.round(Dg(e.ax, e.size) + (e.ox ?? 0))),
	y: Og(Math.round(Dg(e.ay, e.size) + (e.oy ?? 0)))
}), Ng = (e) => {
	let t = Mg(e);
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
function Pg(e) {
	let t = xt(Ng(e));
	return {
		x: e.ax - Dg(e.ax, e.size) + t.x,
		y: e.ay - Dg(e.ay, e.size) + t.y
	};
}
var Fg = (e) => {
	let t = Mg(e);
	return {
		type: 1,
		size: e.size,
		shiftX: t.x,
		shiftY: t.y,
		distance: e.distance,
		units: e.units.trim()
	};
};
function Ig(e, t) {
	let n = Math.min(e.w, e.h), r = !!t && t.calibrated && t.type === 1, i = !!t && t.size >= 24 && t.size <= Math.max(24, n / 4), a = Ag(r || i ? t.size : Math.min(120, Math.max(32, Math.round(n / 16)))), o = t ? xt(t) : {
		x: 0,
		y: 0
	}, s = r ? {
		x: Dg(o.x, a),
		y: Dg(o.y, a)
	} : {
		x: 0,
		y: 0
	};
	return {
		size: a,
		distance: r ? t.distance : 5,
		units: r && t.units.trim() ? t.units.trim() : "尺",
		ax: s.x,
		ay: s.y,
		...t?.baseX || t?.baseY ? {
			ox: t.baseX ?? 0,
			oy: t.baseY ?? 0
		} : {}
	};
}
function Lg(e, t) {
	let n = Pg(e), r = jg(e.size, t);
	return {
		x0: n.x,
		y0: n.y,
		x1: n.x + r * e.size,
		y1: n.y + r * e.size
	};
}
var Rg = {
	top: 76,
	left: 44,
	bottom: 28,
	right: 44
}, zg = (e, t) => kg(t.w / e.size), Bg = (e, t) => kg(t.h / e.size), Vg = (e, t) => {
	let n = Mg(e);
	return {
		cols: zg(e, t).toFixed(1),
		rows: Bg(e, t).toFixed(1),
		size: String(e.size),
		shiftX: String(n.x),
		shiftY: String(n.y),
		distance: String(e.distance),
		units: e.units
	};
};
function Hg(e) {
	let t = {}, n = Number(e.size);
	(!e.size.trim() || !Number.isInteger(n) || n < 10 || n > 2e3) && (t.size = Cg.size);
	for (let n of ["cols", "rows"]) {
		let r = Number(e[n]);
		(!e[n].trim() || !Number.isFinite(r) || r < 1 || r > 500 || Math.abs(r * 10 - Math.round(r * 10)) > 1e-6) && (t[n] = Cg.cells);
	}
	for (let n of ["shiftX", "shiftY"]) /^-?\d+$/.test(e[n].trim()) || (t[n] = Cg.shift);
	let r = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(r) || r <= 0 || Math.abs(r * 100 - Math.round(r * 100)) > 1e-6) && (t.distance = Cg.distance);
	let i = e.units.trim();
	return (!i || i.length > 6) && (t.units = Cg.units), t;
}
function Ug(e, t, n, r) {
	let i = Number(n);
	if (t === "size") return {
		...e,
		size: Ag(i)
	};
	if (t === "cols") return {
		...e,
		size: Ag(r.w / i),
		ax: 0,
		ay: 0
	};
	if (t === "rows") return {
		...e,
		size: Ag(r.h / i),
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
var Wg = (e, t) => ({
	...e,
	size: Ag(t.size),
	ax: 0,
	ay: 0
}), Gg = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n
});
function Kg(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	return {
		...e,
		size: Ag(i / Math.max(1, r))
	};
}
function qg(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	if (!(i >= e.size)) return e;
	let a = t === "x" ? r.x - n.x : r.y - n.y;
	return {
		...e,
		size: Ag(e.size * (i + a) / i)
	};
}
function Jg(e, t, n) {
	let r = n ? 5 : 1;
	return t === "ArrowLeft" ? Gg(e, -r, 0) : t === "ArrowRight" ? Gg(e, r, 0) : t === "ArrowUp" ? Gg(e, 0, -r) : t === "ArrowDown" ? Gg(e, 0, r) : t === "+" || t === "=" ? {
		...e,
		size: Ag(e.size + 1)
	} : t === "-" || t === "_" ? {
		...e,
		size: Ag(e.size - 1)
	} : null;
}
var Yg = (e, t) => {
	let n = Mg(e), r = Mg(t);
	return e.size === t.size && n.x === r.x && n.y === r.y && e.distance === t.distance && e.units === t.units;
}, Xg = 2e3, Zg = 1.5, Qg = (e) => Math.round(e * 100) / 100, $g = (e) => Math.min(Xg, Math.max(10, e)), e_ = (e) => e === 2 || e === 3;
function t_(e) {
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
function n_(e, t, n) {
	let r = t_({
		exact: e,
		ox: 0,
		oy: 0
	}), i = dt(r, {
		i: t,
		j: n
	}), { w: a, h: o } = zt(r);
	return e_(e.type) ? {
		x: i.x,
		y: i.y + o / 4
	} : {
		x: i.x + a / 4,
		y: i.y
	};
}
var r_ = (e, t) => {
	let n = _e(e, t);
	return {
		x: n.x + e.x,
		y: n.y + e.y
	};
};
function i_(e) {
	let t = t_({
		exact: e,
		ox: 0,
		oy: 0
	}), n = Et(t, {
		x: 0,
		y: 0
	}), r = null, i = Infinity;
	for (let t = n.i - 1; t <= n.i + 3; t++) for (let a = n.j - 1; a <= n.j + 3; a++) {
		let n = r_(e, n_(e, t, a));
		if (n.x < -.5 || n.y < -.5) continue;
		let o = n.x + n.y;
		o < i && (i = o, r = n);
	}
	return r ?? r_(e, n_(e, 0, 0));
}
function a_(e, t) {
	let n = t_(e), r = Et(n, t), i = null, a = Infinity;
	for (let n = r.i - 2; n <= r.i + 2; n++) for (let o = r.j - 2; o <= r.j + 2; o++) {
		let r = r_(e.exact, n_(e.exact, n, o));
		if (r.x < -.5 || r.y < -.5) continue;
		let s = Math.hypot(r.x - t.x, r.y - t.y);
		s < a && (a = s, i = r);
	}
	return i ?? i_(e.exact);
}
function o_(e, t) {
	let n = {
		...e,
		x: 0,
		y: 0
	}, r = _e(n, n_(n, 1, 1));
	return {
		...e,
		x: t.x - r.x,
		y: t.y - r.y
	};
}
function s_(e) {
	let t = e.baseX ?? 0, n = e.baseY ?? 0, r = e.exact ?? {
		type: e.type,
		size: kt(e),
		x: e.shiftX - t,
		y: e.shiftY - n,
		stretchX: 1,
		stretchY: 1,
		rotation: 0
	}, i = i_(r);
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
function c_(e, t) {
	return {
		exact: o_({
			type: e,
			size: $g(t.size),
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
var l_ = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n,
	exact: {
		...e.exact,
		x: e.exact.x + t,
		y: e.exact.y + n
	}
});
function u_(e, t) {
	let n = Qg($g(t)), r = n / e.exact.size;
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
function d_(e) {
	let t = _e(e, e_(e.type) ? {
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
function f_(e, t = 4) {
	let { w: n, h: r } = zt(t_(e)), i = _e(e.exact, e_(e.exact.type) ? {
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
function p_(e, t, n = 4) {
	let r = d_(e.exact), i = (t.x - e.ax) * r.x + (t.y - e.ay) * r.y, a = f_(e, n), o = Math.hypot(a.x - e.ax, a.y - e.ay);
	return i > 0 && o > 0 ? u_(e, e.exact.size * i / o) : e;
}
function m_(e, t, n, r) {
	let i = {
		x: t.x - e.ax,
		y: t.y - e.ay
	}, a = {
		x: n.x - e.ax,
		y: n.y - e.ay
	}, o = i.x * i.x + i.y * i.y;
	if (!(o > 0)) return e;
	if (r) return u_(e, e.exact.size * (a.x * i.x + a.y * i.y) / o);
	let s = {
		stretchX: 1,
		stretchY: 1,
		rotation: e.exact.rotation
	}, c = cn(s, i), l = cn(s, a), u = e.exact.size / 2, d = Math.abs(c.x) > u ? l.x / c.x : 1, f = Math.abs(c.y) > u ? l.y / c.y : 1, p = e_(e.exact.type);
	if (!(d > 0) || !(f > 0)) return e;
	let m = e.exact.size * (p ? d : f);
	if (m < 10 || m > 2e3) return e;
	let h = e.exact.stretchX * d / (e.exact.stretchY * f);
	if (h > Zg || h < 1 / Zg) return e;
	let g = cn(s, {
		x: e.exact.x - e.ax,
		y: e.exact.y - e.ay
	}), _ = _e(s, {
		x: g.x * d,
		y: g.y * f
	});
	return {
		...e,
		exact: wt({
			...e.exact,
			stretchX: e.exact.stretchX * d,
			stretchY: e.exact.stretchY * f,
			x: e.ax + _.x,
			y: e.ay + _.y
		})
	};
}
var h_ = (e, t) => {
	let n = cn(e.exact, {
		x: t.x - e.ax,
		y: t.y - e.ay
	});
	return Math.hypot(n.x, n.y) >= 2 * e.exact.size - .5;
}, g_ = (e, t) => Ge(t_(e), t, "vertex");
function __(e, t) {
	let n = [], r = Math.max(1, kt(e) / 20), i = (e, t) => Math.hypot(e.x - t.x, e.y - t.y) < r;
	for (let a = 0; a < 12; a++) {
		let o = a * Math.PI / 6, s = Be(e, Et(e, {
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
var v_ = (e) => String(Math.round(e * 10) / 10 || 0);
function y_(e) {
	let t = at(e.exact);
	return {
		size: v_(e.exact.size),
		shiftX: v_(t.x + e.ox),
		shiftY: v_(t.y + e.oy),
		distance: String(e.distance),
		units: e.units
	};
}
function b_(e, t, n) {
	let r = {}, i = /^-?\d+(\.\d)?$/, a = Number(e.size);
	(!i.test(e.size.trim()) || a < 10 || a > 2e3) && (r.size = "请输入 10 到 2000 之间的数（最多一位小数）");
	for (let t of ["shiftX", "shiftY"]) i.test(e[t].trim()) || (r[t] = "偏移量最多一位小数（单位：像素）");
	let o = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(o) || o <= 0 || Math.abs(o * 100 - Math.round(o * 100)) > 1e-6) && (r.distance = t.distance);
	let s = e.units.trim();
	return (!s || s.length > n) && (r.units = t.units), r;
}
function x_(e, t, n) {
	let r = Number(n);
	if (t === "size") return u_(e, r);
	if (t === "shiftX" || t === "shiftY") {
		let n = at(e.exact), i = t === "shiftX" ? {
			x: r - e.ox - n.x,
			y: 0
		} : {
			x: 0,
			y: r - e.oy - n.y
		};
		return l_(e, i.x, i.y);
	}
	return t === "distance" ? {
		...e,
		distance: r
	} : {
		...e,
		units: n
	};
}
function S_(e, t, n, r, i) {
	let a = r ? 5 : 1;
	if (!i && t === "ArrowLeft") return l_(e, -a, 0);
	if (!i && t === "ArrowRight") return l_(e, a, 0);
	if (!i && t === "ArrowUp") return l_(e, 0, -a);
	if (!i && t === "ArrowDown") return l_(e, 0, a);
	let o = i ? .1 : 1;
	return n === "Equal" || n === "NumpadAdd" || t === "+" || t === "=" ? u_(e, e.exact.size + o) : n === "Minus" || n === "NumpadSubtract" || t === "-" || t === "_" ? u_(e, e.exact.size - o) : null;
}
var C_ = (e) => at(wt(e.exact));
function w_(e, t) {
	let n = C_(e), r = C_(t), i = (e, t) => Math.abs(e - t) < .005;
	return n.type === r.type && i(n.size, r.size) && i(n.x, r.x) && i(n.y, r.y) && Math.abs(n.stretchX - r.stretchX) < 1e-5 && Math.abs(n.stretchY - r.stretchY) < 1e-5 && Math.abs(n.rotation - r.rotation) < 1e-4 && e.distance === t.distance && e.units === t.units;
}
// src/ui/map-next/grid-tool.ts
var T_ = [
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
], E_ = 40;
function D_(e) {
	let t = d(), n = c(), r = Re(), i = g(() => ({
		w: t.current?.width ?? 0,
		h: t.current?.height ?? 0
	})), a = M("square"), o = "square", s = M(null), l = M(null), u = V(null), f = M(null), p = M(!0), m = M("orange"), h = M(!1), _ = 1, v = M("equidistant");
	function y(e) {
		v.value = e, w();
	}
	let b = V([]), x = M(0), S = () => ({
		kind: a.value,
		left: o,
		calib: s.value ? { ...s.value } : null,
		hex: u.value,
		diagonals: v.value
	}), C = (e, t) => JSON.stringify(e) === JSON.stringify(t);
	function w() {
		let e = S();
		b.value[x.value] && C(b.value[x.value], e) || (b.value = [...b.value.slice(0, x.value + 1), e], x.value = b.value.length - 1);
	}
	function T(e) {
		a.value = e.kind, o = e.left, v.value = e.diagonals, s.value = e.calib ? { ...e.calib } : null, l.value = s.value ? Vg(s.value, i.value) : null, u.value = e.hex, f.value = e.hex ? y_(e.hex) : null;
	}
	let E = (e) => {
		let t = b.value[e];
		return t ? (x.value = e, T(t), P.value !== "running" && (P.value = "idle"), !0) : !1;
	}, D = () => E(x.value - 1), O = () => E(x.value + 1), k = g(() => a.value === "rows" || a.value === "cols"), ee = g(() => a.value === "square" ? l.value ? Hg(l.value) : {} : k.value && f.value ? b_(f.value, {
		distance: Cg.distance,
		units: Cg.units
	}, 6) : {}), te = g(() => {
		let e = b.value[0];
		return e ? a.value !== e.kind || v.value !== e.diagonals ? !0 : a.value === "square" ? !!s.value && !!e.calib && !Yg(s.value, e.calib) : k.value ? !!u.value && !!e.hex && !w_(u.value, e.hex) : !1 : !1;
	}), ne = g(() => e.active() && !Object.keys(ee.value).length && (a.value === "none" || !t.gridOn || te.value)), A = g(() => e.active() ? a.value === "none" ? "none" : k.value ? u.value ? t_(u.value) : null : s.value ? {
		type: 1,
		distance: s.value.distance,
		units: s.value.units,
		visible: !0,
		calibrated: !0,
		...Ng(s.value)
	} : null : null), re = g(() => Tg(m.value)), j = () => {
		let e = t.grid;
		return !!e && e.type !== 0 && (e.calibrated || e.visible);
	}, ie = g(() => {
		let e = t.current?._id;
		return e ? xm[e] ?? j() : !1;
	}), ae, oe = !1;
	function se(e) {
		let n = t.current?._id;
		n && (oe = !0, Sm(n, e));
	}
	let ce = (e) => {
		s.value = e, l.value = Vg(e, i.value);
	}, le = (e) => {
		u.value = e, f.value = y_(e);
	};
	function ue(e, t) {
		if (!s.value || !l.value) return;
		let n = {
			...l.value,
			[e]: t
		};
		l.value = n, Hg(n)[e] || (s.value = Ug(s.value, e, t, i.value), l.value = {
			...Vg(s.value, i.value),
			[e]: t
		});
	}
	function de(e, t) {
		if (!u.value || !f.value) return;
		let n = {
			...f.value,
			[e]: t
		};
		f.value = n, b_(n, {
			distance: Cg.distance,
			units: Cg.units
		}, 6)[e] || (u.value = x_(u.value, e, t), f.value = {
			...y_(u.value),
			[e]: t
		});
	}
	function N(e) {
		if (e === a.value) return;
		if (P.value === "running" && we(), e === "none") {
			o = a.value, a.value = e, P.value !== "running" && (P.value = "idle"), w();
			return;
		}
		let t = a.value === "none" ? o : a.value, n = t === "rows" || t === "cols";
		if (e === t) {
			a.value = e, w();
			return;
		}
		let r = n && u.value ? {
			size: u.value.exact.size,
			a: {
				x: u.value.ax,
				y: u.value.ay
			},
			distance: u.value.distance,
			units: u.value.units,
			ox: u.value.ox,
			oy: u.value.oy
		} : s.value ? {
			size: s.value.size,
			a: Pg(s.value),
			distance: s.value.distance,
			units: s.value.units,
			ox: s.value.ox ?? 0,
			oy: s.value.oy ?? 0
		} : null;
		r && (e === "rows" || e === "cols") && le(c_(e === "rows" ? _ === 3 ? 3 : 2 : _ === 5 ? 5 : 4, r)), r && e === "square" && n && ce({
			size: Math.min(2e3, Math.max(10, Math.round(r.size))),
			ax: r.a.x,
			ay: r.a.y,
			distance: r.distance,
			units: r.units || "尺",
			...r.ox || r.oy ? {
				ox: r.ox,
				oy: r.oy
			} : {}
		}), a.value = e, P.value !== "running" && (P.value = "idle"), w();
	}
	let fe = (e, t) => {
		s.value && ce(Gg(s.value, e, t));
	}, pe = (e, t) => {
		u.value && le(l_(u.value, e, t));
	}, me = (e, t) => le(p_(e, t)), he = (e, t, n) => le(m_(e, t, n, p.value));
	function ge(e, t, n, r) {
		if (a.value === "square" && s.value && !r) {
			let t = Jg(s.value, e, n);
			if (!t) return !1;
			ce(t);
		} else if (k.value && u.value) {
			let i = S_(u.value, e, t, n, r);
			if (!i) return !1;
			le(i);
		} else return !1;
		return w(), !0;
	}
	function _e() {
		let e = b.value[0];
		e && (we(), T(e), P.value = "idle", w());
	}
	let ve = (e) => {
		m.value = e;
	}, ye = () => {
		m.value = Eg(m.value);
	}, be = () => {
		h.value = !h.value;
	}, xe = g(() => {
		let n = t.current, r = t.level;
		if (!e.active() || a.value !== "square" || !n || !r || t.gridOn || te.value) return null;
		let o = gn(t.mapSources, n._id, r._id, "base").find((e) => e.reader === "image");
		if (!o || !i.value.w || !i.value.h) return null;
		let s = Pe(o.name, i.value.w, i.value.h);
		return s ? {
			...s,
			fileName: o.name
		} : null;
	});
	function Se() {
		let e = xe.value;
		e && s.value && (ce(Wg(s.value, e)), w());
	}
	let P = M("idle"), F = M(!1), I = null, Ce = 0;
	function we() {
		I?.abort(), I = null, P.value === "running" && (P.value = "idle");
	}
	async function Te(e, r) {
		if (t.base.kind !== "image") return null;
		let i = await t.levelImage(e, r, { player: !1 });
		if (i.state === "asset") {
			let e = n.svc().assets.borrow(i.src);
			try {
				let t = await e.url;
				return t ? await bg(t) : null;
			} finally {
				e.release();
			}
		}
		if (i.state !== "cached" && i.state !== "fetched") return null;
		let a = URL.createObjectURL(i.blob);
		try {
			return await bg(a);
		} finally {
			URL.revokeObjectURL(a);
		}
	}
	async function Ee() {
		let r = t.current, i = t.level;
		if (!e.active() || !k.value || !r || !i || I) return;
		let o = I = new AbortController();
		w(), Ce = x.value, P.value = "running", F.value = !1;
		let s = () => I === o && !o.signal.aborted && e.active() && t.current?._id === r._id && t.level?._id === i._id;
		try {
			let e = await Te(r._id, i._id);
			if (!s()) return;
			if (!e) {
				P.value = "unreadable";
				return;
			}
			let t = {
				width: r.width ?? 0,
				height: r.height ?? 0
			}, c = await dg(n.svc().mapContent.fileUrl("map-reader-worker.js"), e, o.signal);
			if (!s() || !u.value) return;
			if (!hg(c)) {
				P.value = "notfound";
				return;
			}
			let l = u.value, d = a.value === "rows", f = gg(c, e.size, t, _), p = a_({
				...l,
				exact: f
			}, {
				x: l.ax,
				y: l.ay
			});
			le({
				...l,
				exact: f,
				ax: p.x,
				ay: p.y
			}), a.value = f.type < 4 ? "rows" : "cols", P.value = a.value === "rows" === d ? "found" : "switched", w();
		} catch (e) {
			if (!s()) return;
			console.warn("[trpg-assistant] 自动对齐没跑成", e), P.value = "notfound";
		} finally {
			I === o && (I = null, P.value === "running" && (P.value = "idle"));
		}
	}
	let De = () => {
		E(Ce);
	}, L = () => {
		F.value = !0, P.value = "idle";
	};
	function R() {
		let n = t.current?._id, r = t.grid;
		_ = r?.type ?? 1, v.value = r?.diagonals ?? "equidistant";
		let o = Ig(i.value, r);
		if (s.value = o, l.value = Vg(o, i.value), r && r.type >= 2) {
			let e = s_({
				...r,
				distance: r.calibrated ? r.distance : 5,
				units: r.calibrated && r.units.trim() ? r.units : "尺"
			});
			a.value = r.type < 4 ? "rows" : "cols", le(e);
		} else a.value = "square", u.value = null, f.value = null;
		b.value = [S()], x.value = 0, m.value = "orange", h.value = !1, p.value = !0, P.value = "idle", F.value = !1, e.fold(e.narrow());
		let c = Lg(o, i.value), d = o.size;
		if (u.value) {
			let e = u.value, t = f_(e);
			c = {
				x0: Math.min(e.ax, t.x),
				y0: Math.min(e.ay, t.y),
				x1: Math.max(e.ax, t.x),
				y1: Math.max(e.ay, t.y)
			}, d = e.exact.size;
		}
		setTimeout(() => {
			e.active() && e.focus(c, d, u.value ? {
				...Rg,
				top: Rg.top + E_,
				bottom: Rg.bottom + E_
			} : Rg);
		}, 240), oe = !1, ae = n ? xm[n] : void 0, n && !ie.value && Sm(n, !0);
	}
	function Oe() {
		we();
		let e = t.current?._id;
		e && !oe && (ae === void 0 ? Cm(e) : Sm(e, ae)), s.value = null, l.value = null, u.value = null, f.value = null, b.value = [], x.value = 0, h.value = !1, P.value = "idle";
	}
	async function ke() {
		if (!ne.value || t.readOnly) return;
		we();
		let n = t.undoMark();
		try {
			if (a.value === "none") t.setGrid({ type: 0 });
			else if (a.value === "square") {
				if (!s.value) return;
				t.setGrid({
					...Fg(s.value),
					...v.value === (t.grid?.diagonals ?? "equidistant") ? {} : { diagonals: v.value }
				});
			} else {
				let e = u.value;
				if (!e) return;
				let n = C_(e);
				t.setGrid({
					...lt(n, {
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
		b.value = [S()], x.value = 0;
		let i = a.value === "none" ? "已改成无网格" : "网格已校准";
		t.undoToast(i, n) || r.push("success", i), e.exit();
	}
	return {
		img: i,
		kind: a,
		setKind: N,
		isHex: k,
		diagonals: v,
		setDiagonals: y,
		calib: s,
		calibText: l,
		hex: u,
		hexText: f,
		errors: ee,
		touched: te,
		canApply: ne,
		preview: A,
		previewStyle: re,
		lineColorId: m,
		moreOpen: h,
		locked: p,
		gridShown: ie,
		setGridShown: se,
		setCalibField: ue,
		setHexField: de,
		setCalib: ce,
		setHex: le,
		dragAnchor: fe,
		dragHexAnchor: pe,
		dragHexEnd: me,
		dragHexCorner: he,
		record: w,
		undo: D,
		redo: O,
		key: ge,
		reset: _e,
		setLineColor: ve,
		cycleLineColor: ye,
		toggleMore: be,
		filenameGrid: xe,
		applyFilenameGrid: Se,
		auto: P,
		tipClosed: F,
		startAuto: Ee,
		stopAuto: we,
		revertAuto: De,
		closeTip: L,
		enter: R,
		leave: Oe,
		apply: ke,
		nearestCorner: g_
	};
}
// src/ui/map-next/tool-measure.ts
var O_ = (e) => {
	let t = 0;
	for (let n = 1; n < e.length; n++) t += Math.hypot(e[n].x - e[n - 1].x, e[n].y - e[n - 1].y);
	return t;
}, k_ = (e, t) => t > 0 ? `占图宽 ${(e / t * 100).toFixed(1)}%` : "比例未校准";
function A_(e, t, n, r, i = null) {
	if (e.length < 2) return "";
	if (t && i && i.from !== i.to) {
		let n = t.distance || 5, r = zo(t, e, t.diagonals ?? "equidistant", () => 1, !1, e.map((t, r) => (r === e.length - 1 ? i.to : i.from) / n)).cells;
		return `${Ut(r, t)}（高差 ${Math.abs(i.to - i.from)}）`;
	}
	return t ? Ut(Bo(t, e), t, r) : k_(O_(e), n);
}
function j_(e, t, n, r) {
	return n ? Ut(Bo(n, [e, t]), n).replace(/^≈ /, "") : `${(Math.hypot(t.x - e.x, t.y - e.y) / Math.max(1, r) * 100).toFixed(1)}%`;
}
function M_(e, t, n) {
	let r = [];
	for (let i = 1; i < e.length; i++) {
		let a = i === 1 ? "起点" : `拐点${i - 1}`, o = i === e.length - 1 ? "终点" : `拐点${i}`;
		r.push(`${"①②③④⑤⑥⑦⑧⑨⑩"[i - 1] ?? `(${i})`} ${a} → ${o}：${j_(e[i - 1], e[i], t, n)}`);
	}
	return r;
}
// src/core/map/vision-senses.ts
function N_(e, t) {
	let n = [], r = !1;
	for (let i of Array.isArray(e) ? e : []) if (typeof i == "string") for (let e of i.split(/[,，;；]/)) {
		let i = t.find((t) => e.includes(t.name));
		if (!i || n.some((e) => e.id === i.id)) continue;
		let a = /(\d+)\s*尺/.exec(e);
		n.push({
			id: i.id,
			...a ? { range: Number(a[1]) } : {}
		}), e.includes("目盲") && (r = !0);
	}
	return {
		senses: n,
		...r ? { sightFt: 0 } : {}
	};
}
function P_(e, t) {
	return Object.entries(e ?? {}).flatMap(([e, n]) => {
		let r = t.find((t) => t.id === e || t.id.endsWith(`-${e}`));
		return r && typeof n == "number" && n > 0 ? [{
			id: r.id,
			range: n
		}] : [];
	});
}
function F_(e) {
	return e.user ? {
		senses: [...e.user],
		from: "user"
	} : e.sheet?.length ? {
		senses: [...e.sheet],
		from: "sheet"
	} : e.entry?.senses.length ? {
		senses: [...e.entry.senses],
		...e.entry.sightFt === void 0 ? {} : { sightFt: e.entry.sightFt },
		from: "entry"
	} : {
		senses: [],
		from: "none"
	};
}
// src/stores/map-sight.ts
var I_ = /* @__PURE__ */ new Set(), L_ = (e, t) => e.size === t.size && [...e].every((e) => t.has(e)), R_ = Se("map-sight", () => {
	let e = d(), t = Ot(), n = fe(), r = pt(), a = c(), o = g(() => pe(r.workspace ? a.svc().rules.get(r.workspace.ruleId)?.family ?? null : null)), s = g(() => o.value?.senses ?? ze), l = g((t) => {
		let n = e.seenObjects.lighting;
		return n && t && Ee(n, t) ? t : n;
	}), u = g(() => e.current), p = g(() => e.local?.sight === "limited" && !!l.value && ue(u.value, e.level?._id ?? null)), m = M(null), h = g(() => new Set(e.members.map((e) => e.id))), _ = g(() => (u.value?.tokens ?? []).filter((t) => !e.level || !t.level || t.level === e.level._id)), v = (e) => h.value.has(f(e).personId ?? ""), x = (e) => e.hidden === !0 || f(e).secret === !0, S = y(/* @__PURE__ */ new Map());
	N(() => p.value ? _.value.flatMap((e) => f(e).personId ?? []).join() : "", () => void T(), { immediate: !0 });
	let C = /* @__PURE__ */ new Map();
	N(() => r.workspace?.data.kernel, () => void T());
	let w = (e) => JSON.stringify((r.workspace?.data.kernel)?.actors?.find((t) => t.id === e) ?? null);
	async function T() {
		if (p.value) for (let e of new Set(_.value.flatMap((e) => f(e).personId ?? []))) {
			if (Xt(e)) continue;
			let t = w(e);
			if (C.get(e) !== t) {
				C.set(e, t);
				try {
					let t = ((await Xe().read(e)).shellRows?.effects ?? []).flatMap((e) => e.statuses);
					t.join() !== (S.get(e) ?? []).join() && S.set(e, t);
				} catch (t) {
					C.delete(e), console.warn("[trpg-assistant] 读不到人物状态，当没有", e, t);
				}
			}
		}
	}
	let E = (e) => {
		let t = f(e);
		return t.personId ? S.get(t.personId) ?? [] : t.runtime?.statuses ?? [];
	};
	function D(e) {
		let t = f(e), r = t.personId ? n.rows.find((e) => e.id === t.personId) : void 0;
		return F_({
			user: t.senses,
			sheet: r ? P_(r.senses, s.value) : void 0,
			entry: t.runtime?.senses ? N_(t.runtime.senses, s.value) : void 0
		});
	}
	let O = (e) => {
		if (x(e)) return !1;
		let t = f(e).sight;
		return v(e) ? t ?? !0 : Number(e.disposition) === 1 && (t ?? e.sight?.enabled === !0);
	}, k = g(() => {
		let n = u.value;
		if (!n) return [];
		let r = Number(Ye(n)?.size ?? 100), a = _.value.filter(O).map((e) => ({
			...on(n, e),
			size: Math.max(Number(e.width ?? 1), Number(e.height ?? 1)) * r,
			elevation: Number(e.elevation) || 0
		}));
		for (let o of t.teams) {
			let s = t.stateOfTeam(o.who), c = s.marker;
			c?.point && (s.folded.length || !o.ids.length) && s.markerHere && a.push({
				x: c.point.x,
				y: c.point.y,
				size: r,
				elevation: i(n, e.level?._id)
			});
		}
		return a;
	}), ee = g(() => String((u.value ? Ye(u.value)?.units : "") ?? "")), te = (e) => Mt(e, ee.value) ?? e, ne = (e) => it(o.value, ee.value, e), A = g((e) => {
		let t = re();
		return e && JSON.stringify(e) === JSON.stringify(t) ? e : t;
	});
	function re() {
		let n = u.value;
		if (!p.value || !n) return [];
		let r = [], a = /* @__PURE__ */ new Set();
		for (let e of _.value) {
			let t = f(e).personId;
			if (!O(e) || t && a.has(t)) continue;
			t && a.add(t);
			let i = on(n, e), o = D(e), s = e.sight, c = Math.max(Number(e.width ?? 1), Number(e.height ?? 1));
			r.push({
				id: String(e._id),
				x: i.x,
				y: i.y,
				eye: (Number(e.elevation) || 0) + ne(c),
				size: c,
				senses: o.senses.map((e) => e.range === void 0 ? e : {
					...e,
					range: te(e.range)
				}),
				...o.sightFt === void 0 ? {} : { sight: te(o.sightFt) },
				...typeof s?.angle == "number" && s.angle > 0 && s.angle < 360 ? {
					angle: s.angle,
					rotation: Number(e.rotation) || 0
				} : {},
				...E(e).includes("blinded") ? { blinded: !0 } : {}
			});
		}
		for (let s of t.teams) {
			let c = t.stateOfTeam(s.who), l = c.marker;
			if (!l?.point || !c.folded.length && s.ids.length || !c.markerHere || l.vision?.off || c.folded.some((e) => a.has(f(e.token).personId ?? ""))) continue;
			let u = l.vision?.darkvision, d = (o.value?.partySenses ?? []).map((e) => u !== void 0 && e.id.endsWith("darkvision") ? {
				...e,
				range: u
			} : e);
			r.push({
				id: `party:${s.who}`,
				x: l.point.x,
				y: l.point.y,
				eye: i(n, e.level?._id) + ne(1),
				senses: d.filter((e) => e.range !== 0).map((e) => e.range === void 0 ? e : {
					...e,
					range: te(e.range)
				})
			});
		}
		for (let e of l.value.lights) {
			let t = e.doc.config ?? {};
			e.doc.vision === !0 && e.doc.hidden !== !0 && r.push({
				id: `light:${e.id}`,
				x: e.x,
				y: e.y,
				eye: Number(e.doc.elevation) || 0,
				senses: [],
				sight: Math.max(Number(t.bright) || 0, Number(t.dim) || 0)
			});
		}
		return r;
	}
	let j = g(() => {
		let e = m.value ? A.value.filter((e) => e.id === m.value) : [];
		return e.length ? e : A.value;
	}), oe = g(() => u.value?.flags?.[hn]?.reach), se = g(() => l.value ? b(l.value, ee.value, o.value, oe.value, !!e.gridOn) : null), ce = new ie(), le = V(null), de = V(null);
	N([
		p,
		j,
		A,
		l,
		s,
		() => se.value?.px,
		() => se.value?.ignoreLight
	], () => {
		let e = (e) => ae({
			facts: l.value,
			viewers: e,
			definitions: s.value,
			reach: se.value
		}, ce), t = p.value && l.value && se.value;
		le.value = t ? e(j.value) : null, de.value = t ? j.value === A.value ? le.value : e(A.value) : null;
	}, {
		immediate: !0,
		flush: "sync"
	});
	function me(e) {
		let t = l.value;
		if (!p.value || !t || !se.value) return null;
		let n = e.flatMap(({ who: e, points: t }) => {
			let n = A.value.find((t) => t.id === e), r = _.value.find((t) => t._id === e);
			return n && t.length ? [{
				viewer: n,
				lamp: e.startsWith("party:") ? e : `token:${e}`,
				points: t,
				...r && r.locked !== !0 && f(r).autoTurn !== !1 ? { turns: !0 } : {}
			}] : [];
		});
		return n.length ? {
			facts: t,
			definitions: s.value,
			reach: se.value,
			walkers: n
		} : null;
	}
	let he = g(() => l.value ? {
		width: l.value.width,
		height: l.value.height
	} : null), ge = (t) => {
		let n = e.scenes.find((e) => e._id === t);
		if (!n) return null;
		let r = rt(e.asWritten(n));
		return {
			width: r.width,
			height: r.height
		};
	};
	N([
		le,
		_,
		() => [...S.values()]
	], () => {
		let t = le.value, n = u.value, r = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
		if (t && n) {
			let s = i(n, e.level?._id);
			for (let e of _.value) {
				if (v(e) || O(e)) {
					t.at(on(n, e)) === "unseen" && o.add(`tokens:${e._id}`);
					continue;
				}
				let i = E(e), c = t.at(on(n, e), {
					invisible: i.includes("invisible"),
					airborne: (Number(e.elevation) || 0) > s
				});
				c === "unseen" ? r.add(`tokens:${e._id}`) : c === "sensed" && a.add(`tokens:${e._id}`);
			}
		}
		L_(e.unseen, r) || (e.unseen = r.size ? r : I_), L_(e.sensed, a) || (e.sensed = a.size ? a : I_), L_(e.inDark, o) || (e.inDark = o.size ? o : I_), e.pickedThing && r.has(e.pickedThing) && e.clearSelection();
	}, { immediate: !0 });
	function _e() {
		m.value = null, e.unseen = I_, e.sensed = I_, e.inDark = I_;
	}
	N(() => e.pickedThing, (e) => {
		m.value && e !== `tokens:${m.value}` && (m.value = null);
	});
	let ve = g(() => !!se.value?.ignoreLight);
	return {
		anyone: g(() => A.value.length > 0),
		facts: l,
		reach: se,
		reachSet: oe,
		walkOf: me,
		cell: g(() => l.value?.cell ?? 100),
		walkers: k,
		partyView: de,
		bounds: he,
		boundsOf: ge,
		on: p,
		view: le,
		focus: m,
		ignoreLight: ve,
		explore: o,
		definitions: s,
		sensesOfToken: D,
		gives: O,
		isParty: v,
		units: ee,
		reset: _e
	};
}), z_ = [
	"#854535",
	"#c05621",
	"#2b6cb0",
	"#2f855a",
	"#6b46c1"
], B_ = [
	{
		id: "polyline",
		label: "折线",
		icon: "ruler"
	},
	{
		id: "circle",
		label: "圆形",
		icon: "circle"
	},
	{
		id: "cone",
		label: "锥形",
		icon: "triangle"
	},
	{
		id: "line",
		label: "线形",
		icon: "minus"
	},
	{
		id: "rectangle",
		label: "方形",
		icon: "square"
	}
], V_ = Se("map-template-tool", () => {
	let e = d(), t = R_(), n = Re(), r = M("polyline"), a = g(() => r.value !== "polyline"), o = g(() => r.value === "polyline" ? "circle" : r.value), s = M(z_[0]), c = M(!0), l = M(u), f = M("round"), p = M(1), m = M(!0), h = M({
		circle: 0,
		cone: 0,
		line: 0,
		rectangle: 0
	}), _ = M(0), v = V(null), y = V(null), b, x = 0;
	function S(e) {
		b = e, !x && (x = requestAnimationFrame(() => {
			x = 0, b !== void 0 && (v.value = b, b = void 0);
		}));
	}
	function C(e) {
		x &&= (cancelAnimationFrame(x), 0), b = void 0, v.value = e;
	}
	let w = g(() => e.current?.width ?? 0), T = g(() => e.current ? rt(e.asWritten(e.current)) : {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	}), E = g(() => {
		let t = e.gridOn;
		if (!t || !(t.size > 0)) return null;
		let n = t.distance || 5, r = t.units.trim();
		return {
			unitsPerPx: n / t.size,
			unit: nn(r) ? "尺" : r || "格",
			cellPx: t.size
		};
	}), D = g(() => (e.current ? Ye(e.current) : null)?.size || 100), O = g(() => E.value ? E.value.unit : "% 图宽"), k = g(() => E.value ? Math.max(1, p.value * E.value.cellPx) : p.value > 0 ? Math.max(1, fi(p.value, null, w.value || 1e3)) : 40), ee = new ie();
	function te(n, r) {
		if (!r) return null;
		let a = e.seenObjects.lighting;
		if (!a || !a.walls.length) return null;
		ee.use(a);
		let o = i(e.current, e.level?._id) + it(t.explore, t.units, 1);
		return ee.wallsFor(a, {
			x: n.x,
			y: n.y,
			eye: o
		});
	}
	let ne = g(() => !t.on || !e.current ? null : e.fogGate?.at(e.current._id, e.level?._id ?? null) ?? null), A = g(() => {
		let t = e.sceneObjects.paint, n = [];
		for (let r of t) r.collection !== "tokens" || r.shape.type !== "rect" || e.sensed.has(r.key) || n.push({
			key: r.key,
			x: r.shape.x,
			y: r.shape.y,
			width: r.shape.width,
			height: r.shape.height,
			rotation: r.shape.rotation
		});
		return n;
	});
	function re(e, t) {
		return Ti({
			shape: e,
			cell: D.value,
			walls: te(gi(e), t),
			known: ne.value,
			tokens: A.value
		});
	}
	let j = g(() => {
		let t = e.level?._id ?? "", n = T.value, r = (e) => ({
			...e,
			x: e.x - n.x,
			y: e.y - n.y
		});
		return e.templates.filter((e) => !e.levels.length || !t || e.levels.includes(t)).map((e) => ({
			...e,
			shape: r(e.shape)
		}));
	}), ae = g(() => {
		let e = y.value, t = /* @__PURE__ */ new Map();
		for (let n of j.value) {
			let r = e && e.id === n.id ? e.shape : n.shape;
			t.set(n.id, {
				item: r === n.shape ? n : {
					...n,
					shape: r
				},
				measured: re(r, n.clipWalls)
			});
		}
		return t;
	}), oe = g(() => {
		let t = e.pickedThing;
		if (!t || !t.startsWith("regions:")) return null;
		let n = t.slice(8);
		return j.value.some((e) => e.id === n) ? n : null;
	}), se = g(() => oe.value ? ae.value.get(oe.value) ?? null : null);
	function ce(t) {
		t ? e.openSceneObject("regions", t) : oe.value && e.clearSelection();
	}
	let le = g(() => v.value ? re(v.value, c.value) : null), ue = g(() => v.value ? `${mi(v.value, E.value, w.value)} · 盖住 ${le.value?.covered.length ?? 0} 枚` : ""), de = g(() => {
		let e = se.value;
		return e ? mi(e.item.shape, E.value, w.value) : "";
	}), N = g(() => {
		let e = le.value?.covered ?? se.value?.measured.covered;
		return e?.length ? new Set(e) : /* @__PURE__ */ new Set();
	}), fe = g(() => [...N.value].sort().join("|"));
	function pe(e) {
		r.value = e, C(null);
	}
	function me() {
		C(null);
	}
	function he() {
		return {
			widthPx: k.value,
			angle: l.value,
			curvature: f.value,
			square: m.value
		};
	}
	function ge(e, t, n = !1) {
		if (!a.value) return !1;
		let r = oi(o.value, e, t, he());
		return r ? (n ? S(r) : C(r), !0) : !1;
	}
	function _e(e) {
		if (!a.value) return !1;
		let t = o.value, n = h.value[t];
		return n > 0 ? (C(si(t, e, n, {
			...he(),
			height: _.value || n
		})), !0) : (C(si(t, e, E.value ? (t === "line" ? 6 : 4) * E.value.cellPx : (w.value || 1e3) * .15, he())), !0);
	}
	function ve(e, t = v.value) {
		let n = E.value, r = w.value;
		if (t) {
			if (e === "angle" && t.type === "cone") return String(Math.round(t.angle * 10) / 10);
			if (e === "radius" && (t.type === "circle" || t.type === "cone")) return String(Math.round(pi(t.radius, n, r) * 10) / 10);
			if (e === "length" && t.type === "line") return String(Math.round(pi(t.length, n, r) * 10) / 10);
			if (e === "width" && (t.type === "line" || t.type === "rectangle")) return String(Math.round(pi(t.width, n, r) * 10) / 10);
			if (e === "height" && t.type === "rectangle") return String(Math.round(pi(t.height, n, r) * 10) / 10);
			if (e === "side" && t.type === "rectangle") return String(Math.round(pi(t.width, n, r) * 10) / 10);
		}
		if (e === "angle") return String(Math.round(l.value * 10) / 10);
		if (e === "width" && o.value === "line") {
			let e = k.value;
			return String(Math.round(pi(e, n, r) * 10) / 10);
		}
		if (e === "height") {
			let e = _.value || h.value.rectangle;
			return e > 0 ? String(Math.round(pi(e, n, r) * 10) / 10) : "";
		}
		let i = h.value[o.value];
		return i > 0 ? String(Math.round(pi(i, n, r) * 10) / 10) : "";
	}
	function ye(e, t) {
		let n = Number(t);
		if (!Number.isFinite(n) || n <= 0) return;
		if (e === "angle") {
			let e = Math.max(1, Math.min(359, n));
			l.value = e, v.value?.type === "cone" && C(ci(v.value, "angle", e));
			return;
		}
		let r = Math.max(1, fi(n, E.value, w.value || 1e3));
		e === "width" && o.value === "line" ? (p.value = E.value ? r / E.value.cellPx : n, v.value?.type === "line" && C(ci(v.value, "width", r))) : e === "height" ? (_.value = r, v.value?.type === "rectangle" && C(ci(v.value, "height", r))) : (h.value = {
			...h.value,
			[o.value]: r
		}, v.value && C(ci(v.value, e, r)));
	}
	function be(e) {
		f.value = e, v.value?.type === "cone" && C({
			...v.value,
			curvature: e
		});
	}
	function xe(e) {
		m.value = e, v.value?.type === "rectangle" && e && !li(v.value) && C({
			...v.value,
			height: v.value.width
		});
	}
	function Se(e) {
		p.value = e;
		let t = E.value ? Math.max(1, e * E.value.cellPx) : Math.max(1, fi(e * 5, null, w.value || 1e3));
		v.value?.type === "line" && C(ci(v.value, "width", t));
	}
	let P = (e) => e instanceof Error ? e.message : String(e);
	async function F() {
		let t = v.value;
		if (!t || e.readOnly) return null;
		let r = e.undoMark();
		try {
			let n = await e.addTemplate(t, an(t.type), {
				color: s.value,
				clipWalls: c.value
			});
			return C(null), e.undoToast("已留在图上", r), n;
		} catch (e) {
			return n.push("error", `没留住：${P(e)}`), null;
		}
	}
	async function I(t, r) {
		if (e.readOnly) return !1;
		try {
			return await e.editTemplate(t, r), !0;
		} catch (e) {
			return n.push("error", `没改成：${P(e)}`), !1;
		}
	}
	async function Ce(e, t, n) {
		let r = j.value.find((t) => t.id === e);
		if (!r) return !1;
		let i = Number(n);
		if (!Number.isFinite(i) || i <= 0) return !1;
		let a = t === "angle" ? Math.max(1, Math.min(359, i)) : Math.max(1, fi(i, E.value, w.value || 1e3));
		return I(e, { shape: ci(r.shape, t, a) });
	}
	async function we(t) {
		if (e.readOnly) return null;
		try {
			let n = await e.duplicateTemplate(t);
			return ce(n), n;
		} catch (e) {
			return n.push("error", `没复制成：${P(e)}`), null;
		}
	}
	async function Te(t) {
		if (e.readOnly) return !1;
		let r = e.undoMark();
		try {
			return await e.deleteObject("template", t), e.undoToast("已删除模板", r), !0;
		} catch (e) {
			return n.push("error", `没删成：${P(e)}`), !1;
		}
	}
	async function Ee() {
		if (e.readOnly) return 0;
		let t = j.value.map((e) => e.id);
		if (!t.length) return 0;
		let r = e.undoMark();
		try {
			let n = await e.clearTemplates(t);
			return e.undoToast(`已清空 ${n} 个模板`, r), n;
		} catch (e) {
			return n.push("error", `没清空：${P(e)}`), 0;
		}
	}
	return {
		mode: r,
		isShape: a,
		shapeKind: o,
		color: s,
		clipWalls: c,
		coneAngle: l,
		coneCurvature: f,
		lineWidthCells: p,
		rectSquare: m,
		draft: v,
		savedPreview: y,
		scale: E,
		sceneW: w,
		unitLabel: O,
		cellPx: D,
		lineWidthPx: k,
		savedOnLevel: j,
		savedMeasured: ae,
		selectedId: oe,
		selectedEntry: se,
		selectedText: de,
		draftMeasured: le,
		draftText: ue,
		coveredKeys: N,
		coveredSig: fe,
		setMode: pe,
		clearDraft: me,
		dragTo: ge,
		setDraftLive: S,
		flushDraft: C,
		placeDefault: _e,
		displayValue: ve,
		setFieldValue: ye,
		setConeCurvature: be,
		setRectSquare: xe,
		setLineWidthCells: Se,
		selectSaved: ce,
		pinDraft: F,
		editSaved: I,
		setSavedField: Ce,
		duplicateSaved: we,
		removeSaved: Te,
		clearAllSaved: Ee
	};
}), H_ = V(null), U_ = (e, t) => {
	H_.value = {
		scene: e,
		ids: new Set(t),
		seen: !1
	};
}, W_ = () => H_.value ? (H_.value = null, !0) : !1, G_ = (e) => (e.meta?.group ?? []).join("\0");
function K_(e, t) {
	let n = e.find((e) => e.id === t), r = n?.meta?.exclusive;
	return !n || !r ? [] : e.filter((e) => e.id !== t && e.meta?.exclusive === r && G_(e) === G_(n)).map((e) => e.id);
}
function q_(e) {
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
var J_ = {
	place: "point",
	road: "line",
	river: "line",
	region: "area",
	terrain: "area"
};
function Y_(e) {
	if (e.kind && J_[e.kind]) return J_[e.kind];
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
var X_ = (e) => e.meta?.geometry !== "no";
function Z_(e, t) {
	return {
		id: e.id,
		name: e.name,
		geom: Y_(e),
		color: t,
		count: e.count === void 0 ? e.features.length : e.count
	};
}
var Q_ = {
	point: "map-pin",
	line: "path",
	area: "polygon"
}, $_ = (e) => e.normalize("NFKC").trim().toLowerCase(), ev = (e, t) => Qe(e, t) || "未命名";
function tv(e, t) {
	let n = gt(e, t), i = st(e, t), a = r(e, t, "");
	return {
		key: xe(e.id, t.id),
		name: ev(e, t),
		...i !== null && i !== ev(e, t) ? { text: i } : {},
		...n ? {
			icon: n.icon,
			iconLevel: n.level
		} : {},
		...a ? { color: a } : {}
	};
}
var nv = (e, t) => {
	let n = $_(t);
	return !n || $_(e).includes(n);
};
function rv(e, t) {
	let n = we(e.style.categoryIcons?.[t.id]);
	return {
		id: t.id === "未分类" ? null : t.id,
		name: t.name,
		count: t.count,
		...n ? { icon: n } : {},
		...t.color && !te(t) ? { color: t.color } : {}
	};
}
var iv = (e, t) => h(e, t ?? "未分类");
function av(e, t) {
	if (e.name) return e.name;
	if (/^(data|blob):/.test(e.src)) return "内嵌的图片";
	let n = (e.src.split("/").pop() ?? "").trim();
	return n ? /^[0-9a-f]{32,}(\.\w+)?$/i.test(n) ? t(e.src) ?? "图库里的图" : n : "没有贴图";
}
var ov = "场景物件", sv = "数据图层", cv = (e) => `grp:${e.join("\0")}`;
function lv(e, t) {
	let n = e.filter(X_), r = !!$_(t.q), i = (e) => t.found?.get(e) ?? t.open.has(e), a = (e) => t.found?.get(e) === !1, o = new Map(n.map((e) => [e.id, e])), s = /* @__PURE__ */ new Map(), c = (e) => {
		let n = s.get(e);
		return n || (n = Ke(e, t.hidden), s.set(e, n)), n;
	}, l = (e, n, r) => {
		let o = Z_(e, t.colors.get(e.id) ?? ""), s = Lt(e), l = c(e), u = !!$_(n), d = (r, i, a) => r.filter((t) => i || nv(ev(e, t), n)).map((n) => {
			let r = tv(e, n);
			return {
				kind: "item",
				key: r.key,
				layerId: e.id,
				item: r,
				ind: a,
				...Fe(e, n, t.hidden)
			};
		}), f = (r, o, s) => {
			let c = iv(e.id, r.id), p = o || nv(r.name, n), m = i(c), h = m || u && !p ? [...r.children.flatMap((e) => f(e, p, s + 1)), ...d(r.own, p, s + 1)] : [];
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
				cat: rv(e, r),
				open: !1,
				tri: l.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}] : [{
				kind: "cat",
				key: `cat:${c}`,
				layerId: e.id,
				cat: rv(e, r),
				open: g,
				tri: l.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}, ...h];
		}, p = nv(o.name, n), m = i(e.id), h = m || u && !p ? [...s.top.flatMap((e) => f(e, p, r + 1)), ...d(s.loose, p, r + 1)] : [];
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
	}, d = q_(n), f = !!t.tiles && t.tiles.rows.length > 0 || !!t.pins && t.pins.rows.length > 0, p = [...d.groups], m = p.find((e) => e.name === "场景物件" && e.path.length === 1);
	f && !m && (m = {
		name: ov,
		path: [ov],
		layers: [],
		children: []
	}, p.push(m)), m && d.root.length && p.unshift({
		name: sv,
		path: [sv],
		layers: d.root,
		children: []
	});
	let h = m ? [] : d.root, g = [], _ = (e) => [...e.layers, ...e.children.flatMap(_)], v = (e) => {
		let n = t.tiles, o = n.hiddenKey, s = (e) => nv(e, t.q), c = n.rows.filter((e) => !r || s(e.name) || s("图块"));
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
		let o = (e) => nv(e, t.q), s = n.rows.filter((e) => !r || o(e.name) || o("笔记图钉"));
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
		let i = _(e), s = r && nv(e.name, t.q), c = e.layers.flatMap((e) => l(o.get(e), s ? "" : t.q, n + 1)), d = [], p = g.length;
		for (let t of e.children) b(t, n + 1);
		d.push(...g.splice(p));
		let h = m === e && f ? [...t.tiles && t.tiles.rows.length ? v(n + 1) : [], ...y(n + 1)] : [];
		if (r && !s && !c.length && !d.length && !h.length) return;
		let x = cv(e.path), S = !a(x) && (!t.closedGroups?.has(x) || r), C = e.layers.some((e) => o.get(e)?.meta?.exclusive);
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
function uv(e, t, n) {
	if (!n.size) return null;
	if (t) {
		if (n.has(e.id)) return "above";
		for (let r = t.parent; r; r = r.parent) if (n.has(iv(e.id, r.id))) return "above";
	}
	return n.has(t ? iv(e.id, t.id) : e.id) ? "own" : null;
}
// src/ui/map-next/tile-tools.ts
var dv = /^(trpg-asset\/|https?:|data:|blob:)/, fv = Se("map-tile-tools", () => {
	let e = d(), t = Sy(), n = Re(), r = c(), i = y({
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
	}), a = M(null), o = M(null);
	function s(t) {
		let n = e.tileOf(t.id)?.name;
		return av({
			src: t.src,
			...typeof n == "string" && n.trim() ? { name: n.trim() } : {}
		}, e.assetNameOf);
	}
	let l = g(() => t.active === "draw" && t.dMode === "tile"), u = (t) => e.sceneTiles.find((e) => e.id === t) ?? (e.current ? Yt(e.current).find((e) => e.id === t && e.kind === "tile") : void 0) ?? null, f = g(() => {
		let t = e.selected;
		return t && t.kind === "tile" ? u(t.id) : null;
	}), p = g(() => t.active === "draw" && t.dMode === "select" && !!f.value && !e.readOnly), m = g(() => e.cellPx), h = g(() => e.current ? rt(e.current) : {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	});
	async function _(e, t = "") {
		i.src = e, i.name = t || s({
			id: "",
			src: e
		}), i.state = "loading", i.why = "";
		try {
			let t = dv.test(e) ? await r.svc().assets.url(e) : null;
			if (!t) throw Error("这张贴图现在读不到");
			let n = await b(t, e);
			return i.src === e && (i.natW = n.w, i.natH = n.h, i.state = "ready", !0);
		} catch (t) {
			return i.src === e && (i.state = "failed", i.why = t instanceof Error ? t.message : String(t)), !1;
		}
	}
	async function v(e) {
		let t = await _(e.copy ?? e.src, e.name), n = B(e.settings.defaultSize);
		return i.cardSize = t ? n : null, i.note = "", t ? n ? n.unit === "grid" && !m.value ? (i.sizeMode = "orig", i.note = "网格没校准，按原图大小放", !0) : (i.sizeMode = "custom", i.unit = n.unit === "grid" ? "grid" : "px", i.w = n.width, i.h = n.height, !0) : (i.sizeMode = "orig", !0) : !1;
	}
	function b(e, t) {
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
	let x = g(() => {
		if (i.state !== "ready") return null;
		if (i.sizeMode === "orig") return {
			width: i.natW,
			height: i.natH
		};
		let e = Number(i.w), t = Number(i.h);
		if (!(e > 0) || !(t > 0)) return null;
		let n = i.unit === "grid" ? m.value : 1;
		return n ? {
			width: e * n,
			height: t * n
		} : null;
	}), S = g(() => !!x.value && !e.readOnly), C = (e) => e instanceof Error ? e.message : String(e);
	async function w(r, o = !1) {
		let s = x.value;
		if (!s) return !1;
		let c = r;
		if (t.snapOn && !o) {
			let e = t.snapped({
				x: r.x - s.width / 2,
				y: r.y - s.height / 2
			}, o);
			c = {
				x: e.x + s.width / 2,
				y: e.y + s.height / 2
			};
		}
		let l = e.levels.length > 1 && e.level ? [e.level._id] : [], u = e.sceneTiles.filter((e) => e.order[0] === 0).reduce((e, t) => Math.max(e, t.order[1]), 0), d = P();
		try {
			let r = await e.addTile(ft({
				id: d,
				src: i.src,
				cx: c.x,
				cy: c.y,
				width: s.width,
				height: s.height,
				rotation: i.rotation,
				levels: l,
				sort: u + 1
			}, h.value));
			a.value = r.key ?? d;
			for (let e of r.notes) n.push("info", e);
			return i.continuous || t.setDrawMode("select"), e.select("tile", d), !0;
		} catch (e) {
			return n.push("error", `没放成：${C(e)}`), !1;
		}
	}
	let T = V(null), E = (t) => e.tileOf(t);
	async function D(t, r) {
		let i = E(t);
		if (!i) return n.push("error", "没改成：这个图块已经不在图上了"), !1;
		try {
			return await e.editTiles([{
				id: t,
				patch: tt(i, h.value, r)
			}]), !0;
		} catch (e) {
			return n.push("error", `没改成：${C(e)}`), !1;
		}
	}
	let O = () => f.value;
	function k(e) {
		let t = u(e);
		return t || n.push("error", "没改成：这个图块已经不在图上了"), t;
	}
	let ee = async (e, t) => {
		let n = k(e);
		return !!n && await D(e, un(n, t));
	}, te = async (e, t, n) => {
		let r = k(e);
		return !!r && await D(e, ye(r, t, n));
	}, ne = async (e, t, n) => {
		let r = k(e);
		return !!r && await D(e, qe(r, t, n));
	};
	function A(e, t, n) {
		let r = O();
		if (!r) return;
		let i = n ? m.value ?? 10 : 1;
		D(r.id, {
			...r,
			x: r.x + e * i,
			y: r.y + t * i,
			px: r.px + e * i,
			py: r.py + t * i
		});
	}
	async function re(t, r) {
		let i = k(t);
		if (!i) return !1;
		let a = Math.min(1, Math.max(0, Math.round(r * 100) / 100));
		try {
			return await e.editTiles([{
				id: i.id,
				patch: { alpha: a }
			}]), !0;
		} catch (e) {
			return n.push("error", `没改成：${C(e)}`), !1;
		}
	}
	let j = g(() => {
		let t = O();
		return t ? e.sceneTiles.filter((n) => n.order[0] === t.order[0] && (!n.levels.length || !e.level || n.levels.includes(e.level._id))).map((e) => ({
			id: e.id,
			sort: e.order[1]
		})) : [];
	}), ie = g(() => e.current ? en(e.current, e.level?._id) : null), ae = g(() => {
		let e = O();
		return e ? Gt(e.order[0], ie.value) : null;
	});
	async function oe(t) {
		let r = O(), i = ie.value;
		if (!r || i === null || ae.value === t) return !1;
		try {
			return await e.editTiles([{
				id: r.id,
				patch: { elevation: jt(t, i) }
			}]), !0;
		} catch (e) {
			return n.push("error", `没改成：${C(e)}`), !1;
		}
	}
	function se(e) {
		let t = E(e.id), n = t && typeof t.occlusion == "object" && t.occlusion ? t.occlusion : null, r = Array.isArray(n?.modes) ? n.modes.filter((e) => typeof e == "number") : e.occlusion?.modes ?? [], i = typeof n?.alpha == "number" && Number.isFinite(n.alpha) ? Math.min(1, Math.max(0, n.alpha)) : e.occlusion?.alpha ?? 0;
		return r.length ? r.length === 1 && r[0] === 1 ? {
			mode: "fade",
			alpha: i,
			rawModes: r
		} : r.length === 1 && r[0] === 4 ? {
			mode: "radial",
			alpha: i,
			rawModes: r
		} : {
			mode: "other",
			alpha: i,
			rawModes: r
		} : {
			mode: "none",
			alpha: i,
			rawModes: r
		};
	}
	async function ce(t, r, i) {
		let a = k(t);
		if (!a) return !1;
		let o = se(a), s = r === "none" ? 0 : Math.min(.8, Math.max(0, Math.round((i ?? o.alpha) * 100) / 100)), c = r === "none" ? [] : r === "fade" ? [1] : [4];
		try {
			return await e.editTiles([{
				id: a.id,
				patch: { occlusion: {
					modes: c,
					alpha: s
				} }
			}]), !0;
		} catch (e) {
			return n.push("error", `没改成：${C(e)}`), !1;
		}
	}
	let le = (e) => {
		let t = O();
		return !!t && Ie(j.value, t.id, e).length > 0;
	};
	async function ue(t) {
		let r = O();
		if (!r) return !1;
		let i = Ie(j.value, r.id, t);
		if (!i.length) return !1;
		try {
			return await e.editTiles(i.map((e) => ({
				id: e.id,
				patch: { sort: e.sort }
			}))), !0;
		} catch (e) {
			return n.push("error", `没改成：${C(e)}`), !1;
		}
	}
	async function de(t) {
		let r = k(t), i = r ? E(r.id) : null;
		if (!r || !i) return !1;
		let a = P();
		try {
			return await e.addTile(St(i, a, m.value ?? 20, r.order[1] + 1)), e.select("tile", a), !0;
		} catch (e) {
			return n.push("error", `没复制成：${C(e)}`), !1;
		}
	}
	async function N(t) {
		let r = k(t);
		if (!r) return !1;
		let i = !1, a = async (t) => {
			let a = e.undoMark();
			try {
				await e.deleteTiles([r.id], { withNotes: t }), e.selected?.id === r.id && e.clearSelection(), i && e.undoToast("已删除这件图块", a);
			} catch (e) {
				n.push("error", `没删成：${C(e)}`);
			}
		};
		try {
			return i = await Gp([{
				kind: "embedded",
				scene: e.current?._id ?? "",
				field: "tiles",
				id: r.id
			}], "删除这件图块？", a), !0;
		} catch (e) {
			return n.push("error", `没删成：${C(e)}`), !1;
		}
	}
	async function fe(n) {
		let r = k(n);
		r?.src && (i.sizeMode = "orig", i.rotation = 0, t.setDrawMode("tile"), e.clearSelection(), await _(r.src));
	}
	function pe(n) {
		let r = f.value;
		if (e.readOnly || t.dMode !== "select" || !r) return !1;
		let i = n.ctrlKey || n.metaKey;
		if (!i && (n.key === "Delete" || n.key === "Backspace")) return N(r.id), !0;
		if (!i && n.code === "BracketLeft") return ue(n.shiftKey ? "bottom" : "down"), !0;
		if (!i && n.code === "BracketRight") return ue(n.shiftKey ? "top" : "up"), !0;
		if (i && n.key.toLowerCase() === "d") return n.preventDefault(), de(r.id), !0;
		let a = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1]
		}[n.key];
		return !i && a ? (n.preventDefault(), A(a[0], a[1], n.shiftKey), !0) : !1;
	}
	return {
		pen: i,
		live: T,
		alphaPreview: o,
		labelOf: s,
		penSize: x,
		penReady: S,
		placing: l,
		adjusting: p,
		selTile: f,
		cell: m,
		rect: h,
		justPlaced: a,
		setTexture: _,
		applyPicked: v,
		measure: b,
		place: w,
		commitGeom: D,
		setRot: ee,
		setSizeOf: te,
		setCentre: ne,
		nudge: A,
		setAlpha: re,
		stack: ue,
		canStack: le,
		band: ae,
		fgElev: ie,
		setBand: oe,
		occlusionOf: se,
		setOcclusion: ce,
		copy: de,
		remove: N,
		reuse: fe,
		clearPlaced: () => {
			a.value = null;
		},
		onKey: pe
	};
}), pv = Se("wall-select", () => {
	let e = d(), t = qo(), n = g(() => {
		if (e.multi.length >= 2) return e.multi.every((e) => e.kind === "wall") ? e.multi.map((e) => e.id) : [];
		let t = e.pickedThing;
		return t?.startsWith("walls:") ? [t.slice(6)] : [];
	}), r = g(() => {
		if (!n.value.length) return [];
		let e = new Set(n.value);
		return t.walls().filter((t) => e.has(t._id));
	}), i = g(() => n.value.length === 1 ? r.value[0] ?? null : null), a = V(null), o = V(null), s = V([]), c = () => {
		a.value = null, o.value = null, s.value = [];
	};
	N(() => n.value.join(), c);
	function l(t) {
		e.clearMulti(), t ? e.openSceneObject("walls", t) : e.clearSelection();
	}
	function u(t) {
		if (t.length < 2) return l(t[0] ?? null);
		e.clearSelection(), e.setMulti(t.map((e) => ({
			kind: "wall",
			id: e
		})));
	}
	async function f() {
		if (e.readOnly || !n.value.length) return !1;
		if (a.value) {
			let e = a.value;
			return a.value = null, t.merge(e);
		}
		let r = [...n.value];
		return await t.removeWalls(r) ? (l(null), !0) : !1;
	}
	return {
		ids: n,
		walls: r,
		one: i,
		dot: a,
		cut: o,
		preview: s,
		reset: c,
		select: l,
		selectMany: u,
		remove: f,
		copy: () => n.value.length && !e.readOnly ? t.copyWalls(n.value) : Promise.resolve(!1)
	};
}), mv = (e) => !!e && typeof e == "object" && !Array.isArray(e), hv = "adjustDarknessLevel", gv = (e) => Array.isArray(e.behaviors) ? e.behaviors.filter(mv) : [];
function _v(e) {
	let t = e ? gv(e).find((e) => e.type === hv) : void 0;
	if (!t) return null;
	let n = mv(t.system) ? t.system : {};
	return {
		mode: typeof n.mode == "number" ? n.mode : 0,
		modifier: typeof n.modifier == "number" ? n.modifier : 0
	};
}
function vv(e, t) {
	let n = !1;
	return {
		...e,
		behaviors: (e.behaviors ?? []).map((e) => n || !mv(e) || e.type !== hv ? e : (n = !0, {
			...e,
			system: {
				...mv(e.system) ? e.system : {},
				...t
			}
		}))
	};
}
function yv(e, t, n, r, i) {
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
			type: hv,
			disabled: !1,
			system: {
				mode: 0,
				modifier: n
			}
		}]
	};
}
function bv(e) {
	let t = Array.isArray(e?.shapes) ? e.shapes.filter(mv) : [], n = t[0];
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
function xv(e, t) {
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
var Sv = (e) => !!e && typeof e == "object" && !Array.isArray(e), Cv = (e) => typeof e == "number" && Number.isFinite(e) ? e : null, wv = (e) => Array.isArray(e) ? e.filter(Sv) : [], Tv = (e) => Array.isArray(e) ? e.filter((e) => typeof e == "string" && !!e) : [], Ev = (e) => Array.isArray(e.behaviors) ? e.behaviors : [], Dv = (e, t) => Sv(e) && e.type === t && e.disabled !== !0, Ov = (e) => Sv(e.system) ? e.system : {}, kv = (e) => [...Tv(Ov(e).destinations), ...Tv([Ov(e).destination])], Av = (e) => Sv(e?.flags) && Sv(e.flags["trpg-assistant"]) && e.flags["trpg-assistant"].stair === !0, jv = (e) => !!e && (Av(e) || Ev(e).some((e) => Sv(e) && (e.type === "changeLevel" || e.type === "teleportToken"))), Mv = (e) => `Scene.${e.scene}.Region.${e.region}`, Nv = (e) => {
	let t = String(e?.name ?? "").trim();
	return t && !/^楼梯 \d+$/.test(t) ? t : "本图另一处";
};
function Pv(e) {
	let t = Sv(e?.elevation) ? e.elevation : {};
	return {
		bottom: Cv(t.bottom),
		top: Cv(t.top)
	};
}
function Fv(e, t) {
	let { bottom: n, top: r, ...i } = Sv(e.elevation) ? e.elevation : {}, a = {
		...i,
		...t.bottom === null ? {} : { bottom: t.bottom },
		...t.top === null ? {} : { top: t.top }
	}, { elevation: o, ...s } = e;
	return Object.keys(a).length ? {
		...s,
		elevation: a
	} : s;
}
function Iv(e, t, n, r) {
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
		flags: { [hn]: { stair: !0 } }
	};
}
var Lv = (e) => `楼梯 ${Math.max(0, ...e.map((e) => Number(/^楼梯 (\d+)$/.exec(String(e.name ?? ""))?.[1] ?? 0))) + 1}`;
function Rv(e) {
	let t = (e) => {
		let t = Sv(e.elevation) ? e.elevation : {};
		return typeof t.bottom == "number" ? t.bottom : Number(e.sort) || 0;
	};
	return wv(e).map((e, t) => ({
		l: e,
		i: t
	})).sort((e, n) => t(e.l) - t(n.l) || e.i - n.i).map(({ l: e }) => ({
		id: String(e._id),
		name: String(e.name ?? "另一层")
	}));
}
function zv(e, t) {
	let n = Rv(e), r = n.findIndex((e) => e.id === t);
	return r < 0 ? null : n[r + 1]?.id ?? n[r - 1]?.id ?? null;
}
function Bv(e, t, n) {
	if (!Ev(e).some((e) => Dv(e, "changeLevel"))) return [];
	let r = Tv(e.levels);
	return (r.length ? r : n).filter((e) => e !== t && n.includes(e));
}
function Vv(e, t, n, r) {
	let i = Ev(e).filter((e) => !Dv(e, "changeLevel")), a = Ev(e).some((e) => Dv(e, "changeLevel")), o = n.length ? a ? Ev(e) : [...Ev(e), {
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
function Hv(e, t) {
	let n = Ev(e).filter((e) => Dv(e, "teleportToken")).flatMap(kv).flatMap((e) => a(e, t) ?? []);
	return n.filter((e, t) => n.findIndex((t) => e.scene === t.scene && e.region === t.region) === t);
}
function Uv(e, t, n) {
	let r = Ev(e), i = r.findIndex((e) => Dv(e, "teleportToken"));
	return i < 0 ? {
		...e,
		behaviors: [...r, {
			_id: n,
			type: "teleportToken",
			disabled: !1,
			system: { destinations: [Mv(t)] }
		}]
	} : {
		...e,
		behaviors: r.map((e, n) => n === i ? {
			...e,
			system: {
				...Ov(e),
				destinations: [...Tv(Ov(e).destinations), Mv(t)]
			}
		} : e)
	};
}
function Wv(e, t, n) {
	let r = (e) => {
		let r = typeof e == "string" ? a(e, t) : null;
		return !!r && r.scene === n.scene && r.region === n.region;
	}, i = !1, o = Ev(e).flatMap((e) => {
		if (!Sv(e) || e.type !== "teleportToken" || !kv(e).some(r)) return [e];
		i = !0;
		let { destination: t, destinations: n, ...a } = Ov(e), o = Tv(n).filter((e) => !r(e)), s = {
			...e,
			system: {
				...a,
				...Array.isArray(n) ? { destinations: o } : {},
				...typeof t == "string" && !r(t) ? { destination: t } : {}
			}
		};
		return kv(s).length ? [s] : [];
	});
	return i ? {
		...e,
		behaviors: o
	} : e;
}
var Gv = (e) => Ev(e).some((t) => Dv(t, "changeLevel") && Tv(e.levels).length !== 1 || Dv(t, "teleportToken") && kv(t).length > 0), Kv = (e, t) => wv(wv(e).find((e) => e._id === t.scene)?.regions).find((e) => e._id === t.region) ?? null;
function qv(e, t, n) {
	return [[t, n], [n, t]].flatMap(([t, n]) => {
		let r = Kv(e, t), i = r && Wv(r, t.scene, n);
		return r && i !== r ? [{
			scene: t.scene,
			id: t.region,
			doc: i
		}] : [];
	});
}
function Jv(e, t) {
	let n = [{
		scene: t.scene,
		id: t.region,
		doc: null
	}];
	for (let r of wv(e)) for (let e of wv(r.regions)) {
		if (r._id === t.scene && e._id === t.region) continue;
		let i = Wv(e, String(r._id), t);
		i !== e && n.push({
			scene: String(r._id),
			id: e._id,
			doc: Av(e) && !Gv(i) ? null : i
		});
	}
	return n;
}
// src/ui/map-next/light-tool.ts
var Yv = Se("light-tool", () => {
	let e = c(), t = d(), n = pt(), r = Re(), i = g(() => pe(n.workspace ? e.svc().rules.get(n.workspace.ruleId)?.family ?? null : null)?.lights ?? []), a = M("dnd5e-torch"), o = g(() => i.value.find((e) => e.id === a.value) ?? i.value[0] ?? null), s = g(() => t.current ? Ye(t.current)?.units ?? "" : ""), l = g(() => {
		let e = t.current ? Ye(t.current) : null;
		return e && e.distance > 0 ? e.size / e.distance : 20;
	}), u = V(null), p = g(() => {
		let e = t.current, n = t.level?._id ?? "";
		if (!e) return [];
		let r = rt(t.asWritten(e));
		return (e.lights ?? []).filter((e) => !Array.isArray(e.levels) || !e.levels.length || e.levels.includes(n)).map((e) => ({
			...e,
			x: e.x - r.x,
			y: e.y - r.y
		}));
	}), m = g(() => t.pickedThing?.startsWith("lights:") ? t.pickedThing.slice(7) : null), h = g(() => p.value.find((e) => e._id === m.value) ?? null), _ = g(() => h.value ? ht(h.value, i.value, s.value) : null), v = () => t.current?.tokens ?? [], y = (e) => ({
		_id: `token:${e._id}`,
		x: 0,
		y: 0,
		config: e.light ?? {},
		flags: { [hn]: { preset: f(e).lightPreset } }
	}), b = (e) => {
		let t = e?.config ?? {};
		return Number(t.bright) > 0 || Number(t.dim) > 0;
	}, x = (e) => {
		if (e.startsWith("party:")) {
			let t = e.slice(6), n = Ot().stateOfTeam(t).marker?.vision;
			return {
				_id: e,
				x: 0,
				y: 0,
				config: n?.light ?? {},
				flags: { [hn]: { preset: n?.lightPreset } }
			};
		}
		if (!e.startsWith("token:")) return p.value.find((t) => t._id === e) ?? null;
		let t = v().find((t) => `token:${t._id}` === e);
		return t ? y(t) : null;
	};
	async function S(e) {
		let n = e.find((e) => e.id.startsWith("party:"));
		if (n) return Ot().setPartyVision(n.id.slice(6), {
			light: n.light,
			...n.preset ? { lightPreset: n.preset } : {}
		});
		let i = t.current?._id;
		if (!i || t.readOnly) return !1;
		let a = e.flatMap((e) => {
			let t = v().find((t) => t._id === e.id);
			return t ? [{
				scene: i,
				id: e.id,
				token: {
					..._t(t, { lightPreset: e.preset }),
					light: e.light
				}
			}] : [];
		});
		try {
			return await t.writeTokens(a), !0;
		} catch (e) {
			return r.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let C = (e) => e.flags?.[hn]?.preset;
	function w(e, t) {
		return S(e.flatMap((e) => {
			let n = e.startsWith("party:"), r = n ? null : v().find((t) => t._id === e);
			if (!n && !r) return [];
			let a = n ? x(e) : y(r);
			if (!t) return [{
				id: e,
				light: {
					...a.config,
					bright: 0,
					dim: 0
				},
				preset: void 0
			}];
			let o = b(a) ? $t(a, t, s.value, i.value) : {
				...Vt(e, {
					x: 0,
					y: 0
				}, t, s.value),
				config: {
					...a.config,
					...Vt(e, {
						x: 0,
						y: 0
					}, t, s.value).config
				}
			};
			return [{
				id: e,
				light: o.config,
				preset: C(o)
			}];
		}));
	}
	async function T(e, n = []) {
		if (t.readOnly) return !1;
		let i = e.filter((e) => e._id.startsWith("token:") || e._id.startsWith("party:"));
		if (i.length) return S(i.map((e) => ({
			id: e._id.startsWith("token:") ? e._id.slice(6) : e._id,
			light: e.config,
			preset: C(e)
		})));
		try {
			return await t.applySceneBatch("lights", {
				put: e,
				remove: n
			}, { canvas: !0 }), !0;
		} catch (e) {
			return r.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let E = (e) => h.value ? T([e(h.value)]) : Promise.resolve(!1), D = (e) => E((t) => $t(t, e, s.value, i.value)), O = (e) => Vt(P(), e, o.value, s.value, {
		range: Am.last ?? Jt(o.value),
		level: (t.current?.levels?.length ?? 0) > 1 ? t.level?._id ?? null : null,
		elevation: Number(t.level?.elevation?.bottom) || 0
	});
	function k(e) {
		let t = e ? i.value.find((t) => t.id === ht(e, i.value, s.value)) ?? null : o.value, n = e ? z(e, s.value) : Am.last ?? Jt(o.value), r = t || !i.value.length ? Jt(t) : null, a = (e) => Dt(e, s.value);
		return {
			bright: a(n.bright),
			dim: a(n.dim),
			fallback: r && {
				bright: a(r.bright),
				dim: a(r.dim)
			},
			changed: !!r && !At(n, r)
		};
	}
	function ee(e) {
		if (e._id.includes(":")) return;
		let t = k(e);
		jm(t.fallback && !t.changed ? null : z(e, s.value));
	}
	async function te(e, t) {
		let n = {
			...t.bright === void 0 ? {} : { bright: Wt(t.bright, s.value) },
			...t.dim === void 0 ? {} : { dim: Wt(t.dim, s.value) }
		};
		if (!e) {
			let e = {
				...Am.last ?? Jt(o.value),
				...n
			};
			return jm(At(e, Jt(o.value)) ? null : e), !0;
		}
		let r = x(e);
		if (!r) return !1;
		let i = et(r, {
			...z(r, s.value),
			...n
		}, s.value);
		return await T([i]) ? (ee(i), !0) : !1;
	}
	async function ne(e) {
		if (!e) {
			jm(null);
			return;
		}
		let t = x(e), n = t ? k(t).fallback : null;
		t && n && await T([et(t, {
			bright: Wt(n.bright, s.value),
			dim: Wt(n.dim, s.value)
		}, s.value)]) && !e.includes(":") && jm(null);
	}
	async function A() {
		let e = m.value;
		return !e || !await T([], [e]) ? !1 : (t.clearSelection(), !0);
	}
	let re = M(.85), j = g(() => t.current?.regions ?? []), ie = g(() => {
		let e = t.pickedThing?.startsWith("regions:") ? t.pickedThing.slice(8) : null, n = e ? j.value.find((t) => t._id === e) : void 0;
		return n && _v(n) ? n : null;
	}), ae = g(() => _v(ie.value));
	async function oe(e, n = [], i = !1) {
		if (t.readOnly) return !1;
		try {
			return await t.applySceneBatch("regions", {
				put: e,
				remove: n
			}, { canvas: i }), !0;
		} catch (e) {
			return r.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let se = g(() => {
		let e = t.pickedThing?.startsWith("regions:") ? t.pickedThing.slice(8) : null, n = e ? j.value.find((t) => t._id === e) : void 0;
		return n && (_v(n) || jv(n)) ? n : null;
	}), ce = g(() => {
		let e = bv(se.value);
		if (!e || !t.current) return null;
		let n = rt(t.asWritten(t.current));
		return e.map(([e, t]) => [e - n.x, t - n.y]);
	}), le = V(null), ue = (e) => {
		if (!se.value || !t.current) return Promise.resolve(!1);
		let n = rt(t.asWritten(t.current));
		return oe([xv(se.value, e.map((e) => [e[0] + n.x, e[1] + n.y]))]);
	}, de = (e) => ie.value ? oe([vv(ie.value, e)]) : Promise.resolve(!1);
	async function N(e) {
		let n = j.value.filter((e) => _v(e)).length + 1, r = yv({
			region: P(),
			behavior: P()
		}, e, re.value, `明暗区 ${n}`, (t.current?.levels?.length ?? 0) > 1 ? t.level?._id ?? null : null);
		return await oe([r], [], !0) ? r._id : null;
	}
	async function fe() {
		let e = ie.value;
		return !e || !await oe([], [e._id]) ? !1 : (t.clearSelection(), !0);
	}
	return {
		find: x,
		carry: w,
		lit: b,
		presetIdFor: (e) => ht(e, i.value, s.value),
		rangeFacts: k,
		noteRange: ee,
		setRange: te,
		resetRange: ne,
		zonePen: re,
		regions: j,
		shapeDoc: se,
		zoneDoc: ie,
		selectedZone: ae,
		shapeRing: ce,
		shapePreview: le,
		reshape: ue,
		changeZone: de,
		addZone: N,
		removeZone: fe,
		presets: i,
		penId: a,
		pen: o,
		units: s,
		pxPerUnit: l,
		preview: u,
		lights: p,
		selectedId: m,
		selected: h,
		presetOfSelected: _,
		change: E,
		write: T,
		usePreset: D,
		make: O,
		remove: A
	};
}), Xv = {
	class: "trpg-confirm",
	"data-testid": "delete-group"
}, Zv = { class: "trpg-confirm__message" }, Qv = ["aria-label"], $v = ["disabled"], ey = { key: 0 }, ty = { class: "trpg-confirm__actions" }, ny = /* @__PURE__ */ pn({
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
		let r = M(e.keepOff ? "all" : "keep");
		return (i, a) => (H(), t("div", Xv, [
			p("p", Zv, L(e.lead), 1),
			p("div", {
				class: "tv-how",
				role: "radiogroup",
				"aria-label": e.lead
			}, [p("label", { class: Te({ "is-off": !!e.keepOff }) }, [Ve(p("input", {
				"onUpdate:modelValue": a[0] ||= (e) => r.value = e,
				type: "radio",
				name: "tv-how",
				value: "keep",
				disabled: !!e.keepOff,
				"data-testid": "delete-group-keep"
			}, null, 8, $v), [[Le, r.value]]), p("span", null, [O(L(e.keep), 1), e.keepOff ? (H(), t("small", ey, L(e.keepOff), 1)) : vt("", !0)])], 2), p("label", null, [Ve(p("input", {
				"onUpdate:modelValue": a[1] ||= (e) => r.value = e,
				type: "radio",
				name: "tv-how",
				value: "all",
				"data-testid": "delete-group-all"
			}, null, 512), [[Le, r.value]]), p("span", null, L(e.all), 1)])], 8, Qv),
			(H(!0), t(ot, null, n(e.notes ?? [], (e) => (H(), t("p", {
				key: e,
				class: "tv-how__note"
			}, L(e), 1))), 128)),
			p("div", ty, [p("button", {
				class: "trpg-btn",
				type: "button",
				"data-autofocus": "",
				"data-testid": "delete-group-cancel",
				onClick: a[2] ||= (t) => e.onAnswer(null)
			}, "取消"), p("button", {
				class: "trpg-btn trpg-btn--danger",
				type: "button",
				"data-testid": "delete-group-go",
				onClick: a[3] ||= (t) => e.onAnswer(r.value)
			}, L(e.go), 1)])
		]));
	}
}), ry = { class: "mn-form__lead" }, iy = ["aria-label"], ay = [
	"aria-checked",
	"disabled",
	"title",
	"data-testid",
	"onClick"
], oy = { class: "mn-pick__name" }, sy = {
	key: 1,
	class: "mn-pick__why"
}, cy = {
	key: 0,
	class: "mn-pick__none"
}, ly = {
	key: 1,
	class: "trpg-field mn-form__newname"
}, uy = ["placeholder", "aria-label"], dy = {
	key: 0,
	class: "trpg-field__err",
	role: "alert"
}, fy = {
	key: 2,
	class: "mn-form__also"
}, py = { key: 0 }, my = { class: "mn-form__actions" }, hy = ["disabled"], gy = /* @__PURE__ */ pn({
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
		let r = e, i = M(""), a = M(r.start ?? null), o = M(""), s = M(!1), c = M(null), l = M(r.also?.on ?? !1), u = g(() => {
			let e = i.value.trim().toLowerCase();
			return e ? r.choices.filter((t) => t.naming || t.label.toLowerCase().includes(e)) : r.choices;
		}), d = g(() => !!r.also && a.value !== null && (r.also.when?.(a.value) ?? !0)), f = M(null);
		tn(() => {
			r.start && Ze(() => f.value?.querySelector("[aria-checked=\"true\"]")?.scrollIntoView({ block: "center" }));
		});
		let m = g(() => r.choices.find((e) => e.key === a.value)?.naming ?? null), h = g(() => m.value?.check(o.value) ?? null);
		N(m, (e) => {
			e && Ze(() => c.value?.focus());
		});
		function _() {
			s.value = !0, a.value !== null && !h.value && r.onAnswer({
				key: a.value,
				also: d.value && l.value,
				...m.value ? { name: o.value.trim() } : {}
			});
		}
		return (g, v) => (H(), t("form", {
			class: "mn-form",
			"data-testid": "move-to",
			novalidate: "",
			onSubmit: Zt(_, ["prevent"])
		}, [
			p("p", ry, L(e.lead), 1),
			e.choices.length > 8 ? Ve((H(), t("input", {
				key: 0,
				"onUpdate:modelValue": v[0] ||= (e) => i.value = e,
				class: "trpg-input mn-form__filter",
				type: "text",
				placeholder: "搜名字…",
				"aria-label": "搜名字",
				"data-autofocus": "",
				"data-testid": "move-to-filter",
				autocomplete: "off"
			}, null, 512)), [[Ht, i.value]]) : vt("", !0),
			p("ul", {
				ref_key: "list",
				ref: f,
				class: "mn-pick",
				role: "radiogroup",
				"aria-label": e.lead,
				"data-testid": "move-to-list"
			}, [(H(!0), t(ot, null, n(u.value, (e) => (H(), t("li", { key: e.key }, [p("button", {
				type: "button",
				class: "mn-pick__row",
				role: "radio",
				"aria-checked": a.value === e.key,
				disabled: e.here || !!e.why,
				title: e.label,
				style: Ce(e.depth ? { paddingLeft: `${8 + Math.min(e.depth, 5) * 14}px` } : void 0),
				"data-testid": `move-to-${e.key || "top"}`,
				onClick: (t) => a.value = e.key
			}, [
				v[5] ||= p("i", {
					class: "mn-pick__dot",
					"aria-hidden": "true"
				}, null, -1),
				e.icon ? (H(), se(Tt, {
					key: 0,
					name: e.icon,
					size: 16
				}, null, 8, ["name"])) : vt("", !0),
				p("span", oy, L(e.label), 1),
				e.here || e.why ? (H(), t("em", sy, L(e.here ? "现在在这里" : e.why), 1)) : vt("", !0)
			], 12, ay)]))), 128)), u.value.length ? vt("", !0) : (H(), t("li", cy, "没有找到「" + L(i.value.trim()) + "」", 1))], 8, iy),
			m.value ? (H(), t("div", ly, [Ve(p("input", {
				ref_key: "field",
				ref: c,
				"onUpdate:modelValue": v[1] ||= (e) => o.value = e,
				class: "trpg-input",
				type: "text",
				maxlength: "60",
				placeholder: m.value.hint,
				"aria-label": m.value.hint,
				autocomplete: "off",
				"data-testid": "move-to-name",
				onInput: v[2] ||= (e) => s.value = !0
			}, null, 40, uy), [[Ht, o.value]]), h.value && s.value ? (H(), t("span", dy, [j(Tt, {
				name: "warning",
				size: 14
			}), O(L(h.value), 1)])) : vt("", !0)])) : vt("", !0),
			d.value ? (H(), t("label", fy, [Ve(p("input", {
				"onUpdate:modelValue": v[3] ||= (e) => l.value = e,
				type: "checkbox",
				"data-testid": "move-to-also"
			}, null, 512), [[Rt, l.value]]), p("span", null, [O(L(r.also.label), 1), !l.value && r.also.off ? (H(), t("small", py, L(r.also.off), 1)) : vt("", !0)])])) : vt("", !0),
			p("div", my, [p("button", {
				class: "trpg-btn",
				type: "button",
				"data-testid": "move-to-cancel",
				onClick: v[4] ||= (t) => e.onAnswer(null)
			}, "取消"), p("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "submit",
				disabled: a.value === null || !!h.value,
				"data-testid": "move-to-go"
			}, L(e.go), 9, hy)])
		], 32));
	}
}), _y = 0, vy = (e) => x({
	key: `move-to:${++_y}`,
	title: e.title,
	component: ve(gy),
	props: (t) => ({
		lead: e.lead,
		choices: e.choices,
		go: e.go ?? "移到这里",
		...e.start ? { start: e.start } : {},
		...e.also ? { also: e.also } : {},
		onAnswer: t
	})
}, null), yy = (e) => x({
	key: `delete-group:${++_y}`,
	title: e.title,
	component: ve(ny),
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
async function by(e, t = {}) {
	let n = d(), r = `${n.current?._id}:${n.level?._id ?? ""}`, i = Ae(Oe(n.scenes, n.campaignOrder)).flatMap(({ scene: e, depth: n }) => {
		let i = U(e), a = i.length > 1;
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
	}), a = await vy({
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
var xy = Se("stair-tool", () => {
	let e = d(), t = Re(), n = () => e.scenes, r = g(() => e.current), i = (t) => e.pickedThing?.startsWith(`${t}:`) ? e.pickedThing.slice(t.length + 1) : null, a = g(() => {
		let e = i("regions"), t = e ? r.value?.regions?.find((t) => t._id === e) : void 0;
		return t && jv(t) ? t : null;
	}), o = g(() => {
		let e = i("drawings"), t = e ? (r.value?.drawings ?? []).find((t) => t._id === e) : void 0;
		return [
			2,
			21,
			22,
			3
		].includes(Number(t?.flags?.levels?.drawingMode));
	}), s = g(() => r.value ? U(r.value).map((e) => e._id) : []), c = g(() => s.value.length > 1 ? e.level?._id ?? null : null), l = g(() => c.value ? Rv(U(r.value)).filter((e) => e.id !== c.value) : []), u = g(() => a.value && c.value ? Bv(a.value, c.value, s.value) : []), f = g(() => a.value && r.value ? Hv(a.value, r.value._id).map((e) => {
		let t = n().find((t) => t._id === e.scene), i = t?.regions?.find((t) => t._id === e.region), a = !!i;
		return {
			to: e,
			key: `${e.scene}.${e.region}`,
			found: a,
			label: a ? e.scene === r.value._id ? `去 ${Nv(i)}` : `去 ${t.name || "另一张图"}` : "那张图还没导入"
		};
	}) : []), p = g(() => Pv(a.value)), m = g(() => u.value.length > 0 || f.value.length > 0);
	async function h(n) {
		if (e.readOnly || !n.length) return !1;
		try {
			return await e.writeRegions(n), !0;
		} catch (e) {
			return t.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let _ = (t) => rt(e.asWritten(t));
	async function v(e) {
		let t = r.value;
		if (!t) return null;
		let n = _(t), i = P(), a = c.value, o = Iv({ region: i }, e.map((e) => ({
			x: e.x + n.x,
			y: e.y + n.y
		})), Lv(t.regions ?? []), a), s = a ? zv(U(t), a) : null;
		return a && s && (o = Vv(o, a, [s], P())), await h([{
			scene: t._id,
			id: i,
			doc: o
		}]) ? i : null;
	}
	async function y(e) {
		let t = a.value, n = c.value;
		if (!t || !n) return;
		let i = u.value.includes(e) ? u.value.filter((t) => t !== e) : [...u.value, e];
		await h([{
			scene: r.value._id,
			id: t._id,
			doc: Vv(t, n, i, P())
		}]);
	}
	async function b(e) {
		a.value && await h(qv(n(), {
			scene: r.value._id,
			region: a.value._id
		}, e));
	}
	async function x() {
		let t = a.value;
		return !t || !await h(Jv(n(), {
			scene: r.value._id,
			region: t._id
		})) ? !1 : (e.clearSelection(), !0);
	}
	function C(t, n) {
		let r = Sy();
		r.select("draw"), r.setDrawMode("select"), e.clearMulti(), e.openSceneObject("regions", n);
	}
	function w(t) {
		let r = D(n(), t, e.level?._id ?? null);
		if (!r) return;
		e.open(t.scene), r.level && U(e.current).length && e.openLevel(r.level);
		let i = rt(e.current), a = I(r.polygons);
		C(t.scene, t.region), e.focusOn({
			x: a.x - i.x,
			y: a.y - i.y
		});
	}
	async function T(e) {
		let t = a.value, n = r.value;
		if (!t || !n) return;
		let i = Pv(t);
		(i.bottom !== e.bottom || i.top !== e.top) && await h([{
			scene: n._id,
			id: t._id,
			doc: Fv(t, e)
		}]);
	}
	function E(i, a, o, s) {
		let c = bv(a), l = c?.map((e) => e[0]) ?? [], u = c?.map((e) => e[1]) ?? [], d = Ye(i)?.size || 100, f = c ? {
			width: (Math.max(...l) - Math.min(...l)) / d,
			height: (Math.max(...u) - Math.min(...u)) / d
		} : {
			width: 1,
			height: 1
		}, p = Sy(), m = Ot();
		p.exit(), o !== i._id && e.open(o), s && e.openLevel(s);
		let g = (e, t) => {
			let n = r.value, i = Ye(n), a = i?.size || 100, o = f.width * a, s = f.height * a, c = rt(n), l = {
				width: Math.max(1, Math.round(f.width)),
				height: Math.max(1, Math.round(f.height))
			}, u = S({
				x: 0,
				y: 0,
				...l
			}, i), d = m.placeAt(n._id, e, l, t);
			return {
				x: d.x - c.x + (u.width - o) / 2,
				y: d.y - c.y + (u.height - s) / 2,
				width: o,
				height: s
			};
		};
		_p.value = {
			label: String(a.name || "楼梯"),
			size: 1,
			ghost: g,
			run: async (o, s) => {
				let c = r.value, l = n().find((e) => e._id === i._id)?.regions?.find((e) => e._id === a._id);
				if (!c || !l) {
					t.push("error", "原来那个楼梯已经不在了，没有建");
					return;
				}
				let u = g(o, s), d = _(c), f = P(), p = U(c).length > 1 ? e.level?._id ?? null : null, m = {
					scene: i._id,
					region: a._id
				}, v = {
					scene: c._id,
					region: f
				}, y = Uv(Iv({ region: f }, [
					[0, 0],
					[1, 0],
					[1, 1],
					[0, 1]
				].map(([e, t]) => ({
					x: u.x + d.x + e * u.width,
					y: u.y + d.y + t * u.height
				})), Lv(c.regions ?? []), p), m, P());
				await h([{
					scene: i._id,
					id: a._id,
					doc: Uv(l, v, P())
				}, {
					scene: c._id,
					id: f,
					doc: y
				}]) && C(c._id, f);
			}
		};
	}
	function O() {
		let t = r.value, n = a.value;
		t && n && !e.readOnly && E(t, n, t._id, c.value);
	}
	async function k() {
		let t = r.value, n = a.value;
		if (!t || !n || e.readOnly) return;
		let i = await by("这个楼梯通到哪张图，选好再点楼梯落在哪", {
			title: "通到…",
			same: "（这张图的另一处）"
		});
		i && E(t, n, i.scene, i.level);
	}
	return {
		doc: a,
		oldOne: o,
		floors: l,
		ticked: u,
		links: f,
		linked: m,
		elevation: p,
		add: v,
		toggleFloor: y,
		setElevation: T,
		unlink: b,
		remove: x,
		open: w,
		connectHere: O,
		connect: k
	};
}), Sy = Se("map-tools", () => {
	let e = d(), t = ni(), n = ne(), r = Re(), a = y({
		mode: "none",
		phase: "loading",
		viewportReady: !1,
		hasVector: !1,
		canvasW: 0,
		narrow: !1
	}), o = V(null), s = g(() => e.current?.width ?? 0), c = g(() => {
		let t = e.base.kind;
		return a.mode === "base" && a.phase === "ready" && (t === "image" || t === "canvas") && !!e.current?.width && !!e.current.height;
	});
	function u(n) {
		let r = (e) => ({
			ok: !1,
			reason: e
		});
		if (t.onMap) return r("正在挑东西，先收尾或取消");
		if (a.mode === "blank" && n === "draw") return e.readOnly ? r($m) : e.current?.width && e.current.height ? {
			ok: !0,
			reason: ""
		} : r(Zm);
		if (a.mode !== "base") return r(Zm);
		let i = !!(e.current?.width && e.current.height);
		return a.phase === "unsupported" && !a.hasVector && !(n === "draw" && i) ? r(Qm) : n === "fog" ? e.readOnly ? r("只读窗口不能改迷雾") : i && e.inCampaign ? {
			ok: !0,
			reason: ""
		} : r(Zm) : n === "measure" ? a.viewportReady ? {
			ok: !0,
			reason: ""
		} : r(Zm) : e.readOnly ? r(n === "draw" ? $m : eh) : n === "draw" ? i ? {
			ok: !0,
			reason: ""
		} : r(th) : c.value ? {
			ok: !0,
			reason: ""
		} : r(nh);
	}
	let f = g(() => nm(vm)), p = g(() => rm(vm, vm.activeToolSetId)), m = g(() => p.value.tools.filter((t) => t !== "fog" || !e.readOnly && !!e.inCampaign).map(qp)), h = (e) => {
		f.value.some((t) => t.id === e) && ym({
			...vm,
			activeToolSetId: e
		});
	}, _ = M(null), b = M(!1), x = M(0), S = y({
		measure: !0,
		draw: !1,
		grid: !1,
		fog: !1
	}), C = g(() => !!_.value && !S[_.value]), w = () => {
		_.value && (S[_.value] = !S[_.value]);
	}, T = M([]), D = M([]), O = M(!1), k = M(null), ee = M(void 0), te = M("center"), A = g(() => e.gridOn), re = g(() => !!A.value), j = g(() => re.value ? te.value : "free");
	function ie(e) {
		e !== "free" && !re.value ? r.push("info", rh) : te.value = e;
	}
	function ae(e) {
		let t = A.value;
		return j.value === "free" || !t ? e : Ge(t, e, j.value);
	}
	let oe = g(() => !O.value && k.value && T.value.length ? [...T.value, k.value] : T.value);
	function se(t) {
		let n = he(e.sceneObjects.paint.filter((e) => e.collection === "tokens"), t.x, t.y, 0)[0], r = n && e.current ? Ot().spot(e.current._id, n.id)?.token : null;
		return r ? Number(r.elevation ?? 0) : i(e.current, e.level?._id);
	}
	let ce = g(() => A_(oe.value, A.value, s.value, ee.value, oe.value.length > 1 ? {
		from: se(oe.value[0]),
		to: se(oe.value.at(-1))
	} : null)), le = g(() => _.value === "measure" && T.value.length > 0 && !O.value), ue = g(() => Math.max(0, T.value.length - 1)), de = 0;
	N([oe, A], async () => {
		let t = ++de, n = A.value, r = e.measureRule;
		if (!n || !r || oe.value.length < 2) ee.value = void 0;
		else try {
			let e = await r(n, oe.value);
			t === de && (ee.value = e);
		} catch {
			t === de && (ee.value = void 0);
		}
	});
	function fe() {
		T.value = [], D.value = [], O.value = !1, k.value = null, ee.value = void 0;
	}
	let pe = (e) => {
		k.value = ae(e);
	};
	function me(e) {
		let t = ae(e);
		D.value = [], O.value ? (T.value = [t], O.value = !1) : T.value = [...T.value, t];
	}
	function ge(e) {
		D.value = [], O.value = !1, T.value = [ae(e)];
	}
	function _e(e) {
		if (!T.value.length) return;
		let t = ae(e);
		T.value = [T.value[0], t], D.value = [], O.value = !0, k.value = null;
	}
	function ye() {
		let e = T.value[T.value.length - 1];
		e && (D.value = [...D.value, e], T.value = T.value.slice(0, -1), O.value = !1, k.value = null);
	}
	function be() {
		let e = D.value[D.value.length - 1];
		e && (D.value = D.value.slice(0, -1), T.value = [...T.value, e]);
	}
	let xe = () => {
		T.value.length >= 2 && (O.value = !0, D.value = [], k.value = null);
	}, Se = g(() => T.value.length > 0), P = g(() => D.value.length > 0), F = M("area"), I = M("area"), Ce = M(null), Te = V(null), Ee = y({
		point: "common",
		line: "common",
		area: "common"
	}), De = y({
		point: {},
		line: {},
		area: {}
	}), L = (e) => Yh(e, Ee[e], rt(e)), R = (e) => {
		let t = L(e);
		return t.find((t) => t.name === De[e][Ee[e]]) ?? t[0] ?? null;
	}, Oe = y({
		point: g(() => R("point")?.name ?? ""),
		line: g(() => R("line")?.name ?? ""),
		area: g(() => R("area")?.name ?? "")
	}), ke = y({
		point: ng("point"),
		line: ng("line"),
		area: ng("area")
	}), Ae = g(() => ke.point.icon ? "icon" : "dot"), je = null, Ne = "trpg-map-pen-icons", Pe = M((() => {
		try {
			let e = JSON.parse(localStorage.getItem(Ne) ?? "[]");
			return Array.isArray(e) ? e.map(we).filter((e) => !!e).slice(0, 5) : [];
		} catch {
			return [];
		}
	})());
	function Fe(e) {
		if (!e) ke.point.icon && (je = ke.point.icon), delete ke.point.icon;
		else {
			ke.point.icon = e, je = e, Pe.value = [e, ...Pe.value.filter((t) => t.src !== e.src)].slice(0, 5);
			try {
				localStorage.setItem(Ne, JSON.stringify(Pe.value));
			} catch {}
		}
	}
	function Ie() {
		return je ? (ke.point.icon = je, !0) : !1;
	}
	let Le = g(() => {
		let t = Oe.point, n = Xh("point", t), r = e.sceneLayers.find((e) => e.origin?.type === "drawn" && e.kind === n), i = r ? we(r.style.categoryIcons?.[t]) : void 0;
		return i ? {
			name: t,
			icon: i
		} : null;
	}), ze = y({
		point: [],
		line: [],
		area: []
	}), Be = M(!1), Ve = M(!0), z = ug(e, qo), He = M("line"), We = g(() => _.value === "draw" && F.value === "line" ? R("line")?.wall ?? null : null), Ke = g(() => He.value === "free" && !lg(We.value) && _.value === "draw" && F.value === "line"), qe = M(!1), Je = g(() => _.value === "draw" && (!!We.value || F.value === "select" && qe.value)), Ye = 1, B = M([]), Xe = M([]), Ze = M(!1), $e = M(null), et = g(() => Ve.value && re.value), tt = g(() => _.value === "draw" && F.value !== "select" && F.value !== "tile" && F.value !== "light" && I.value !== "point" ? B.value.length : 0), nt = g(() => e.allLayers.filter((e) => e.origin?.type === "drawn").flatMap((e) => e.features.map((t) => ({
		kind: Qh(t.geometry),
		category: Qt(e, t),
		difficult: t.properties[Ja] === !0
	})))), rt = (e) => {
		let t = $h(e, nt.value);
		return [...t, ...ze[e].filter((n) => !t.includes(n) && !Uh[e].some((e) => e.name === n))];
	}, it = (e) => [...Uh[e].map((e) => e.name), ...rt(e)];
	function at(e) {
		e && !re.value ? r.push("info", rh) : Ve.value = e;
	}
	let ot = () => at(!et.value), st = (e) => re.value && Ve.value !== e;
	function ct(e) {
		F.value !== e && (Et(() => ct(e)) || (tt.value > 0 && Ln(ih), qe.value = e === "select" && !!We.value, z.clear(), B.value = [], Xe.value = [], U.value = null, Be.value = !1, F.value = e, e !== "select" && e !== "tile" && e !== "light" && (I.value = e)));
	}
	function lt(e, t) {
		let n = [Ee[e], ...Jh(e)].find((n) => Yh(e, n, rt(e)).some((e) => e.name === t));
		!n || n === Ee[e] && R(e)?.name === t || e === I.value && Et(() => lt(e, t)) || dt(e, () => {
			Ee[e] = n, De[e][n] = t;
		});
	}
	function ut(e, t) {
		Ee[e] !== t && (e === I.value && Et(() => ut(e, t)) || dt(e, () => {
			Ee[e] = t, Be.value = !1;
		}));
	}
	function dt(e, t) {
		let n = R(e)?.wall;
		t();
		let r = R(e)?.wall;
		e === I.value && n !== r && ((n || r) && B.value.length && (Ln(ih), B.value = [], Xe.value = []), z.clear());
	}
	let ft = (e, t) => {
		Object.assign(ke[e], t);
	}, mt = () => {
		Be.value = !0;
	}, ht = () => {
		Be.value = !1;
	};
	function gt(e, t) {
		let n = Zh(t);
		return n ? (it(e).includes(n) || (ze[e] = [...ze[e], n]), Be.value = !1, n) : null;
	}
	function _t(e) {
		let t = gt(I.value, e);
		if (!t) return;
		let n = I.value, r = Uh[n].some((e) => e.name === t) ? "common" : "custom";
		Ee[n] = r, De[n][r] = t;
	}
	function vt(t) {
		let n = e.current, r = e.level;
		if (!n) return [];
		let i = r && e.levels.length > 1 ? r._id : void 0, a = e.allLayers.find((e) => e.scene === n._id && e.level === i && e.source?.key === `drawn:${t}`);
		return a ? a.features.map((e) => String(e.properties?.name ?? "")) : [];
	}
	function bt(e) {
		ct("select"), $e.value = null, k.value = null, Ze.value = !1, bn(e);
	}
	function xt(e, t) {
		let n = sg(A.value, e, et.value, t);
		return Ze.value = n.snapped, n.pt;
	}
	function St(e, t, n) {
		Ye = n;
		let r = We.value;
		if (!r) return xt(e, t);
		let i = z.snap(e, r, {
			alt: t,
			zoom: n,
			grid: et.value,
			chain: B.value
		});
		return Ze.value = !t && i !== e, i;
	}
	let Ct = !1, wt = null, Tt = () => !!z.origin.value && !lg(z.origin.value.preset) && B.value.length >= 2;
	function Et(e) {
		return Tt() ? (Gt().then((t) => {
			t && e();
		}), !0) : !1;
	}
	let Dt = V(null), kt = V(null), At = g(() => _.value === "draw" && F.value === "line" && lg(We.value) ? We.value : null), jt = g(() => Ke.value || !!At.value), Mt = () => z.origin.value ?? (e.current ? {
		scene: e.current._id,
		level: e.level?._id ?? null
	} : null), Nt = (e, t) => ({
		at: e,
		tolerance: 12 / Ye,
		grid: et.value && !t
	}), Pt = g(() => {
		let e = At.value, t = Mt(), n = kt.value, r = Dt.value, i = B.value[0];
		if (!e || !t) return null;
		let a;
		if (n) a = {
			from: St(n.from, n.alt, Ye),
			to: St(n.to, n.alt, Ye)
		};
		else if (!r) return null;
		else if (i) a = {
			from: i,
			to: St(r.p, r.alt, Ye)
		};
		else if (r.alt) return null;
		else a = { at: r.p };
		let o = qo().previewDoorway(a, e, Nt(t, !!(n?.alt ?? r?.alt)));
		return o ? "error" in o ? {
			...o.ghost,
			taken: [],
			why: Pa[o.error]
		} : {
			...o.door,
			taken: o.path ?? [],
			why: ""
		} : null;
	});
	async function Ft(e, t) {
		let n = z.origin.value;
		if (n && !Ct && lg(n.preset)) {
			Ct = !0;
			try {
				let r = await qo().addDoorway(e, n.preset, {
					...Nt(n, t),
					locked: z.options.locked
				});
				if (!r) return;
				if ("error" in r) {
					r.error !== "failed" && (z.note.value = Pa[r.error]);
					return;
				}
				B.value = [], Xe.value = [], z.clear(), qt(r.id);
			} finally {
				Ct = !1;
			}
		}
	}
	function It(e, t, n) {
		z.note.value = "";
		let r = B.value[0];
		if (r) {
			let n = St(e, t, Ye);
			Math.hypot(n.x - r.x, n.y - r.y) >= 2 && Ft({
				from: r,
				to: n
			}, t);
			return;
		}
		z.begin(n);
		let i = Mt();
		!t && i && qo().previewDoorway({ at: e }, n, Nt(i, t)) ? Ft({ at: e }, t) : (Xe.value = [], B.value = [St(e, t, Ye)]);
	}
	function Lt(e, t, n) {
		let r = At.value;
		kt.value = null, r && !Ct && (z.note.value = "", z.begin(r), B.value = [], Ft({
			from: St(e, n, Ye),
			to: St(t, n, Ye)
		}, n));
	}
	let Rt = "wall";
	N(We, (e) => {
		e && F.value === "line" && (Rt = e);
	});
	function zt() {
		if (_.value !== "draw" && Hn("draw"), _.value !== "draw") return;
		ct("line"), ut("line", "tactic");
		let e = L("line").find((e) => e.wall === Rt);
		e && lt("line", e.name);
	}
	let Bt = (e) => {
		r.push("info", Pa[e]);
	}, Vt = g(() => We.value ? Tt() : ag(I.value, tt.value)), Ht = V(null), Ut;
	function Wt(e) {
		Ht.value = [...e], clearTimeout(Ut), Ut = setTimeout(() => {
			Ht.value = null;
		}, 700);
	}
	function Gt() {
		return wt ??= Kt().finally(() => {
			wt = null;
		});
	}
	async function Kt() {
		let e = z.origin.value;
		if (!e || Ct) return !1;
		let t = [...B.value];
		if (t.length < 2 || e.owner !== (pt().owner?.ownerKey ?? "")) return B.value = [], Xe.value = [], z.clear(), t.length < 2;
		Ct = !0;
		try {
			let n = e.preset === "oneway" ? z.options.side : void 0;
			return await qo().drawWalls(t, e.preset, {
				at: e,
				...n ? { side: n } : {},
				...z.options.height ? { height: z.options.height } : {}
			}) ? (B.value = [], Xe.value = [], z.clear(), z.options.continuous[Ee[I.value]] && Wt(t), !0) : !1;
		} finally {
			Ct = !1;
		}
	}
	function qt(t = "") {
		k.value = null, Ze.value = !1, !z.options.continuous[Ee[I.value]] && (ct("select"), t && e.openSceneObject("walls", t));
	}
	function Jt(e, t, n) {
		if (Ke.value || Ct) return;
		if (lg(n)) {
			Ye = t.zoom, It(e, t.alt, n);
			return;
		}
		let r = St(e, t.alt, t.zoom), i = B.value.at(-1);
		z.note.value = "", i ? Math.hypot(r.x - i.x, r.y - i.y) < 2 || (Xe.value = [], B.value.length >= 3 && t.toFirst !== null && cg(t.toFirst, t.touch) ? (B.value = [...B.value, B.value[0]], Gt().then((e) => {
			e && qt();
		})) : B.value = [...B.value, r]) : (z.begin(n), Xe.value = [], B.value = [r]);
	}
	function Yt(e, t) {
		let n = We.value, r = ha(e, 5 / t);
		r.length < 2 || Ct || (n && z.begin(n), Xe.value = [], B.value = r, en());
	}
	function Xt(e, t) {
		if (F.value === "select" || F.value === "tile" || F.value === "light") return;
		let n = We.value;
		if (n) {
			Jt(e, {
				...t,
				zoom: t.zoom ?? Ye
			}, n);
			return;
		}
		if (Ke.value) return;
		if (a.mode === "base" && !c.value) {
			r.push("info", `${th}；现在只能画战术类型的墙`);
			return;
		}
		if (!R(I.value)) {
			r.push("info", "先新建一个类型，再画");
			return;
		}
		let i = xt(e, t.alt);
		I.value === "point" ? tn($t("point", [i]), [i]) : I.value === "area" && B.value.length >= 3 && t.toFirst !== null && cg(t.toFirst, t.touch) ? en() : (Xe.value = [], B.value = [...B.value, i]);
	}
	let Zt = (e) => {
		let t = JSON.parse(JSON.stringify(ke[e]));
		return t.icon || delete t.icon, t;
	};
	function $t(t, n) {
		let i = R(t);
		if (!i) return r.push("info", "先新建一个类型，再画"), null;
		let a = i.name, o = i.layer;
		if (i.darkness) return Yv().addZone(n).then((t) => {
			t && (ct("select"), e.clearMulti(), e.openSceneObject("regions", t));
		}), null;
		try {
			let r = e.drawFeature(o, og(t, n), {
				name: ig(rg(a), vt(o)),
				category: a,
				[Ue]: Zt(t),
				...i.difficult ? { [Ja]: !0 } : {}
			});
			return e.select(o, r), r;
		} catch (e) {
			return r.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), null;
		}
	}
	function en() {
		let e = I.value;
		if (We.value) {
			Tt() && Gt().then((e) => {
				e && qt();
			});
			return;
		}
		if (e === "point" || F.value === "select" || F.value === "tile" || F.value === "light" || !ag(e, B.value.length)) return;
		let t = [...B.value], n = $t(e, t);
		B.value = [], Xe.value = [], tn(n, e === "area" ? [...t, t[0]] : t);
	}
	function tn(t, n) {
		t && (k.value = null, Ze.value = !1, $e.value = null, z.options.continuous[Ee[I.value]] ? (e.clearSelection(), Wt(n)) : (ct("select"), bn(t), matchMedia("(pointer: coarse)").matches || (Ce.value = t)));
	}
	let nn = () => {
		Xe.value = [...Xe.value, ...[...B.value].reverse()], B.value = [], z.note.value = "";
	};
	function rn() {
		let e = B.value[B.value.length - 1];
		e && (Xe.value = [...Xe.value, e], B.value = B.value.slice(0, -1));
	}
	function H() {
		let e = Xe.value[Xe.value.length - 1];
		e && (Xe.value = Xe.value.slice(0, -1), B.value = [...B.value, e]);
	}
	function an() {
		let t = e.selected;
		t && t.kind !== "party" && t.id.includes("/") && !e.featureAt(t.id) && e.clearSelection();
	}
	function on(e) {
		let t = (e) => e.slice(0, Math.max(0, e.indexOf("/"))), n = U.value;
		e.key && n && t(e.key) !== t(n) && e.key.slice(t(e.key).length) === n.slice(t(n).length) && (U.value = e.key);
		for (let t of e.notes) r.push("info", t);
	}
	let sn = (e) => {
		if (U.value && e.length) {
			let t = U.value;
			for (let [n, r] of e) t = t.split(n).join(r);
			U.value = t;
		}
	};
	async function cn() {
		try {
			sn((await e.undoDraw()).rekeyed);
		} catch (e) {
			r.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function un() {
		try {
			sn((await e.redoDraw()).rekeyed);
		} catch (e) {
			r.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function dn() {
		B.value.length ? rn() : (Xe.value = [], await cn(), an());
	}
	async function fn() {
		Xe.value.length ? H() : B.value.length || (await un(), an());
	}
	let pn = g(() => B.value.length > 0 || e.drawHistory.past.length > 0), mn = g(() => Xe.value.length > 0 || B.value.length === 0 && e.drawHistory.future.length > 0), U = M(null), hn = M(null), gn = M(!1), _n = M(!1);
	N(U, () => {
		hn.value = null;
	});
	let vn = g(() => {
		let t = U.value, n = t ? e.featureAt(t) : null;
		return !t || !n ? null : {
			key: t,
			kind: Qh(n.feature.geometry),
			name: Qe(n.layer, n.feature) || "未命名",
			layerName: n.layer.name,
			moved: e.featureMoved(t),
			hasNote: E(n.feature.properties.note).length > 0,
			style: yt(n.feature.properties._style) ?? {},
			follow: v(n.layer, n.feature, Dh(e.sceneLayers).get(n.layer.id) ?? wh[0])
		};
	});
	N(vn, (e) => {
		U.value && !e && (U.value = null);
	});
	let yn = (t) => {
		_.value === "draw" && F.value === "select" && (U.value = null, e.select("tile", t));
	}, bn = (t) => {
		if (_.value !== "draw" || F.value !== "select") return;
		U.value = t;
		let n = t ? e.featureAt(t) : null;
		t && n ? e.select(Me(n.layer), t) : e.clearSelection();
	};
	N(() => e.selected?.id ?? null, (t) => {
		if (_.value !== "draw" || F.value !== "select") return;
		let n = t ? e.paneOf(e.selected) : null, r = n?.kind === "feature" ? n.id : null;
		U.value !== r && (U.value = r);
	});
	let xn = g(() => F.value === "select" ? vn.value?.kind ?? null : I.value);
	function Sn(t, n) {
		try {
			on(e.editFeatureProps(t, { [Ue]: n }));
		} catch (e) {
			r.push("error", `没能改外观：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function Cn(t) {
		let n = e.featureAt(t), r = e.base;
		if (!n || !r || !n.feature.geometry) return null;
		let i = l(r, n.layer);
		return i ? {
			geometry: n.feature.geometry,
			toPx: i,
			fromPx: ln(r, n.layer)
		} : null;
	}
	function wn(t, n) {
		try {
			on(e.reshapeFeature(t, n));
		} catch (e) {
			r.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function Tn() {
		let t = U.value;
		if (t && vn.value?.moved) try {
			on(e.restoreFeatureAt(t));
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
		let i = Qe(n.layer, n.feature) || "未命名", a = E(n.feature.properties.note).length > 0, o = e.heldOf({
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
			U.value === t && (U.value = null), Dn(), e.undoToast(oh(i, a && !n), o, s.length && !n ? { actions: [{
				label: "看笔记",
				run: () => e.spotNotes(s)
			}] } : {});
		};
		!o.length && !a ? c(!1) : Gp([{
			kind: "feature",
			layer: n.layer.id,
			feature: String(n.feature.id)
		}], `删除「${i}」？`, c).catch((e) => r.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	async function W() {
		let t = e.multi.length;
		if (e.readOnly || t < 2) return;
		if (e.multi.some((e) => e.kind === "wall")) {
			e.multi.every((e) => e.kind === "wall") && await pv().remove();
			return;
		}
		let n = e.current?._id ?? "";
		await Gp(e.multi.map((e) => e.kind === "tile" ? {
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
	function kn(t) {
		if (!e.featureAt(t) || e.readOnly || (_.value !== "draw" && Hn("draw"), _.value !== "draw")) return;
		ct("select"), bn(t);
		let n = e.featurePoint(t);
		n && e.focusOn(n);
	}
	function An(t) {
		e.readOnly || (_.value !== "draw" && Hn("draw"), _.value === "draw" && (ct("select"), qe.value = !0, pv().select(t)));
	}
	function jn(t) {
		e.readOnly || (_.value !== "draw" && Hn("draw"), _.value === "draw" && (ct("select"), e.clearMulti(), e.openSceneObject("lights", t)));
	}
	function Mn(t) {
		e.readOnly || (_.value !== "draw" && Hn("draw"), _.value === "draw" && (ct("select"), yn(t)));
	}
	function Nn(t) {
		if (!e.readOnly) try {
			let n = e.undoMark(), i = e.duplicate(t.map((e) => ({
				kind: "feature",
				id: e
			})));
			for (let e of i.notes) r.push("info", e);
			let a = i.keys[0] ? e.featureAt(i.keys[0]) : null;
			i.keys.length === 1 && a ? _.value === "draw" && F.value === "select" ? bn(i.keys[0]) : e.select(Me(a.layer), i.keys[0]) : e.setMulti(i.keys.map((e) => ({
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
		let i = Yi(n.geometry, t === "" ? [] : t.split(",").map(Number));
		"refused" in i ? r.push("info", i.refused) : (hn.value = null, wn(e, i.geometry));
	}
	let G = D_({
		active: () => _.value === "grid",
		narrow: () => a.narrow,
		focus: (e, t, n) => {
			let r = o.value;
			r && !r.enlarge(t, 40, 48, e, n) && r.reveal(e, n);
		},
		fold: (e) => {
			S.grid = e;
		},
		exit: () => Bn()
	}), In = g(() => tt.value > 0 ? "stroke" : _.value === "grid" && G.touched.value ? "grid" : null), Ln = (e) => {
		r.push("info", e, { ms: 2e3 });
	};
	function Rn() {
		if (Et(Rn)) return;
		let e = In.value;
		Bn(), e === "stroke" ? Ln(ih) : e === "grid" && Ln(ah);
	}
	function zn() {
		fe(), V_().clearDraft(), z.clear(), qe.value = !1, B.value = [], Xe.value = [], U.value = null, Be.value = !1, ze.point = [], ze.line = [], ze.area = [], Ze.value = !1, $e.value = null, b.value = !1, _.value === "grid" && G.leave();
	}
	function Bn() {
		_.value && (zn(), Dn(), _.value = null, e.local && (e.local.ui.tool = null), e.toolGate = null);
	}
	function Vn(t) {
		u(t).ok && e.local && (e.local.ui.picking && e.stopPicking(), zn(), _.value = t, e.local.ui.tool = t, e.toolGate = Wn, t === "grid" && G.enter());
	}
	function Hn(e) {
		if (_.value === e || !u(e).ok || Et(() => Hn(e))) return;
		let t = In.value;
		_.value &&= (zn(), Dn(), null), Vn(e), t === "stroke" ? Ln(ih) : t === "grid" && Ln(ah);
	}
	function Un() {
		if (Et(Un)) return;
		let e = In.value;
		Bn(), e === "stroke" && Ln(ih);
	}
	function Wn(e, t) {
		let n = _.value;
		return n ? Et(e) ? !1 : t === "level" ? n === "grid" ? (G.stopAuto(), !0) : n === "measure" ? (fe(), V_().clearDraft(), !0) : (U.value = null, tt.value > 0 && (B.value = [], Xe.value = [], Ln(ih)), !0) : (Rn(), !0) : !0;
	}
	N(() => e.current?._id, () => {
		_.value && Rn();
	}), N(() => _.value && a.phase !== "loading" ? u(_.value) : null, (e) => {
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
	function K(e) {
		e.code === "Space" && (b.value = !1);
	}
	function Kn(t, n, r) {
		if (n === "Escape") return e.local?.ui.picking ? (e.stopPicking(), !0) : W_() ? !0 : e.selected ? (e.clearSelection(), !0) : !1;
		if (n === "Delete" && !r) {
			let t = e.selected;
			return !t || t.kind === "party" || !t.id.includes("/") || !e.featureAt(t.id) || e.readOnly ? !1 : (On(t.id), !0);
		}
		return r && n.toLowerCase() === "z" ? t.shiftKey ? e.drawHistory.future.length ? (un().then(an), !0) : !1 : e.drawHistory.past.length ? (e.undoDraw().then(an), !0) : !1 : r && n.toLowerCase() === "y" && e.drawHistory.future.length ? (un().then(an), !0) : !1;
	}
	function qn(r) {
		if (r.defaultPrevented || n.isOpen || Gn(r)) return !1;
		let i = r.key;
		if (t.onMap) return i !== "Escape" || r.isComposing || r.keyCode === 229 ? !1 : (e.overlapCard ? e.closeOverlap() : t.cancel(), !0);
		let a = r.ctrlKey || r.metaKey;
		if (e.multi.length >= 2 && !a && !r.altKey && (i === "Escape" || i === "Delete" || i === "Backspace")) return i === "Escape" ? (e.clearMulti(), !0) : !e.readOnly && (W(), !0);
		let o = _.value;
		if (!o && Pp(r)) return !0;
		if (!a && !r.altKey) {
			let t = i.length === 1 ? i.toLowerCase() : "", n = t ? {
				m: "measure",
				d: "draw",
				g: "grid",
				f: "fog"
			}[t] : void 0;
			if (n) return !m.value.some((e) => e.id === n) || !u(n).ok ? !1 : (o === n ? Un() : Hn(n), !0);
			if (t === "w") return !m.value.some((e) => e.id === "draw") || !u("draw").ok ? !1 : (o === "draw" && F.value === "line" && We.value ? Un() : zt(), !0);
			if (t === "v" && o === "draw") return ct("select"), !0;
			if (t === "t" && o === "draw" && !e.readOnly) return ct("tile"), !0;
		}
		if (!o) return Kn(r, i, a);
		if (o === "draw" && fv().onKey(r)) return !0;
		if (o === "draw" && F.value === "select" && xy().doc && (i === "Delete" || i === "Backspace")) return xy().remove(), !0;
		if (o === "draw" && F.value === "select" && Yv().selectedZone && (i === "Delete" || i === "Backspace")) return Yv().removeZone(), !0;
		if (o === "draw" && F.value === "select" && Yv().selectedId && (i === "Delete" || i === "Backspace")) return Yv().remove(), !0;
		if (o === "draw" && F.value === "select" && pv().ids.length) {
			let e = pv();
			if (a && !r.shiftKey && i.toLowerCase() === "d") return r.preventDefault(), e.copy(), !0;
			if (i === "Delete" || i === "Backspace") return e.remove(), !0;
			if (i === "Escape") return e.select(null), !0;
		}
		if (o === "draw" && F.value === "select" && a && !r.shiftKey && i.toLowerCase() === "d") {
			r.preventDefault();
			let t = e.multi.length >= 2 ? e.multi.filter((e) => e.kind === "feature").map((e) => e.id) : U.value ? [U.value] : [];
			return t.length && Nn(t), !0;
		}
		if (r.code === "Space" && !a) return b.value = !0, !0;
		if (i === "Escape") return Be.value ? (Be.value = !1, !0) : o === "draw" && (F.value === "tile" || F.value === "light") ? (ct("select"), !0) : (o === "draw" && tt.value ? nn() : o === "draw" && hn.value !== null && vn.value?.kind !== "point" ? hn.value = null : o === "measure" && V_().isShape && V_().draft ? V_().clearDraft() : o === "measure" && T.value.length ? fe() : Bn(), !0);
		if (i === "Enter") return o === "measure" && le.value ? (xe(), !0) : o === "draw" && tt.value ? (en(), !0) : o === "grid" && (G.canApply.value && G.apply(), !0);
		if (i === "Backspace" || i === "Delete") return o === "measure" && i === "Backspace" && le.value ? (ye(), !0) : o === "draw" && tt.value && i === "Backspace" ? (rn(), !0) : o === "draw" && F.value === "select" && U.value ? (hn.value === null ? Pn() : Fn(), !0) : i === "Backspace";
		if (a && i.toLowerCase() === "z") {
			let e = r.shiftKey;
			return o === "draw" ? (e ? fn() : dn(), !0) : o === "measure" ? (V_().isShape ? e ? fn() : dn() : e ? be() : ye(), !0) : (e ? G.redo() : G.undo(), !0);
		}
		return a && i.toLowerCase() === "y" ? o === "grid" ? (G.redo(), !0) : o === "draw" ? (fn(), !0) : o === "measure" && (V_().isShape ? fn() : be(), !0) : !(o !== "grid" || a || !G.key(i, r.code, r.shiftKey, r.altKey));
	}
	let Jn = g(() => !!e.local?.ui.picking);
	return {
		env: a,
		setEnv: (e) => {
			Object.assign(a, e);
		},
		bridge: o,
		registerBridge: (e) => {
			o.value = e ? ve(e) : null;
		},
		availability: u,
		sets: f,
		activeSet: p,
		visibleTools: m,
		chooseSet: h,
		active: _,
		spaceDown: b,
		viewTick: x,
		benchFolded: S,
		benchOpen: C,
		toggleBench: w,
		partyLocked: g(() => !!_.value),
		mPts: T,
		mDone: O,
		hover: k,
		mLive: oe,
		mText: ce,
		mSnap: te,
		mSnapEff: j,
		mPending: le,
		mSegs: ue,
		canMeasureUndo: Se,
		canMeasureRedo: P,
		setMeasureSnap: ie,
		clearMeasure: fe,
		measureHover: pe,
		measureClick: me,
		measureBegin: ge,
		measureDragEnd: _e,
		measureUndo: ye,
		measureRedo: be,
		finishMeasure: xe,
		dMode: F,
		dKind: I,
		born: Ce,
		dragging: Te,
		hoverPointKey: $e,
		pickExistingPoint: bt,
		benchKind: xn,
		dType: Oe,
		dStyle: ke,
		customOpen: Be,
		drawnFound: nt,
		customTypes: rt,
		typeNames: it,
		dSet: Ee,
		setTypes: L,
		setType: lt,
		setTypeSet: ut,
		wallPen: z,
		wallPreset: We,
		dShape: He,
		freeDraw: Ke,
		showWalls: Je,
		penPoint: St,
		drawFreehand: Yt,
		openingGhost: Pt,
		pointer: Dt,
		doorDrag: kt,
		dragDraw: jt,
		dragOpening: Lt,
		wallNote: Bt,
		canFinishStroke: Vt,
		flash: Ht,
		setStyle: ft,
		penLook: Ae,
		penRecent: Pe,
		penFollow: Le,
		setPenIcon: Fe,
		usePenIcon: Ie,
		openCustom: mt,
		closeCustom: ht,
		addDrawType: _t,
		setSelStyle: Sn,
		snapOn: et,
		snapAvail: re,
		snapFor: st,
		snapHit: Ze,
		dPts: B,
		strokeN: tt,
		toggleSnap: ot,
		setSnap: at,
		setDrawMode: ct,
		drawClick: Xt,
		finishStroke: en,
		cancelStroke: nn,
		popPoint: rn,
		undoStep: dn,
		redoStep: fn,
		canUndo: pn,
		canRedo: mn,
		snapped: xt,
		sel: U,
		selVertex: hn,
		boxMode: gn,
		addMode: _n,
		deleteMulti: W,
		editObject: kn,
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
		placing: Jn,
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
		onKey: qn,
		onKeyUp: K
	};
});
export { Mh as $, Tl as $n, yi as $r, um as $t, T_ as A, nf as An, Ja as Ar, bh as At, Tg as B, Pd as Bn, Vi as Br, rh as Bt, H_ as C, cp as Cn, ws as Cr, Im as Ct, R_ as D, Yf as Dn, Qo as Dr, Xm as Dt, V_ as E, op as En, us as Er, Jm as Et, d_ as F, Dd as Fn, ya as Fr, lh as Ft, Vh as G, Kd as Gn, Ii as Gr, Em as Gt, qg as H, Md as Hn, qi as Hr, yh as Ht, f_ as I, Ed as In, Ma as Ir, fh as It, Zh as J, wd as Jn, Ji as Jr, ym as Jt, Uh as K, Gd as Kn, Fi as Kr, Nm as Kt, wg as L, Od as Ln, va as Lr, dh as Lt, __ as M, ef as Mn, ca as Mr, mh as Mt, e_ as N, Qd as Nn, Na as Nr, Rm as Nt, M_ as O, qf as On, Yo as Or, Ym as Ot, g_ as P, Zd as Pn, Oa as Pr, Lm as Pt, wh as Q, El as Qn, li as Qr, sm as Qt, Sg as R, kd as Rn, Ui as Rr, uh as Rt, U_ as S, gp as Sn, xs as Sr, Vm as St, z_ as T, hp as Tn, ms as Tr, qm as Tt, jg as U, Nd as Un, Wi as Ur, Fm as Ut, Kg as V, jd as Vn, Ki as Vr, vh as Vt, Bh as W, qd as Wn, Hi as Wr, Pm as Wt, Jh as X, mu as Xn, Ei as Xr, Kp as Xt, Qh as Y, $ as Yn, Pi as Yr, vm as Yt, tg as Z, jl as Zn, _i as Zr, lm as Zt, lv as _, yp as _n, Ps as _r, xh as _t, vy as a, qp as an, Zs as ar, Rh as at, K_ as b, dp as bn, js as br, gh as bt, Nv as c, zp as cn, Us as cr, Nh as ct, pv as d, Sp as dn, Ws as dr, Bm as dt, vi as ei, fm as en, ac as er, jh as et, fv as f, Cp as fn, zs as fr, Gm as ft, iv as g, vp as gn, Rs as gr, Ch as gt, uv as h, _p as hn, Is as hr, Wm as ht, yy as i, ni as ii, dm as in, Xs as ir, Oh as it, h_ as j, tf as jn, Xa as jr, ph as jt, j_ as k, lf as kn, qo as kr, Sh as kt, vv as l, Tp as ln, Ks as lr, Ah as lt, Q_ as m, bp as mn, Vs as mr, sh as mt, xy as n, ei as ni, rm as nn, tc as nr, zh as nt, Yv as o, Gp as on, Ys as or, kh as ot, sv as p, wp as pn, Bs as pr, Km as pt, Gh as q, Vd as qn, ji as qr, Mm as qt, by as r, $r as ri, im as rn, rc as rr, Dh as rt, jv as s, Wp as sn, Hs as sr, Ih as st, Sy as t, mi as ti, cm as tn, ic as tr, Ph as tt, _v as u, xp as un, qs as ur, zm as ut, Y_ as v, ap as vn, Ms as vr, Um as vt, B_ as w, pp as wn, hs as wr, hh as wt, W_ as x, fp as xn, Ds as xr, Hm as xt, av as y, mp as yn, ks as yr, _h as yt, Pg as z, Ad as zn, Bi as zr, ch as zt };
