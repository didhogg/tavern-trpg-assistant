// node_modules/ol/util.js
function e() {
	throw Error("Unimplemented abstract method.");
}
var t = 0;
function n(e) {
	let n = e;
	return n.ol_uid ||= String(++t);
}
function r(e) {
	return !!e && typeof e.then == "function" && typeof e.catch == "function";
}
// node_modules/ol/extent/Relationship.js
var i = {
	UNKNOWN: 0,
	INTERSECTING: 1,
	ABOVE: 2,
	RIGHT: 4,
	BELOW: 8,
	LEFT: 16
};
// node_modules/ol/extent.js
function a(e) {
	let t = m();
	for (let n = 0, r = e.length; n < r; ++n) x(t, e[n]);
	return t;
}
function o(e, t, n) {
	return h(Math.min.apply(null, e), Math.min.apply(null, t), Math.max.apply(null, e), Math.max.apply(null, t), n);
}
function s(e, t, n) {
	return n ? (n[0] = e[0] - t, n[1] = e[1] - t, n[2] = e[2] + t, n[3] = e[3] + t, n) : [
		e[0] - t,
		e[1] - t,
		e[2] + t,
		e[3] + t
	];
}
function c(e, t) {
	return t ? (t[0] = e[0], t[1] = e[1], t[2] = e[2], t[3] = e[3], t) : e.slice();
}
function l(e, t, n) {
	let r, i;
	return r = t < e[0] ? e[0] - t : e[2] < t ? t - e[2] : 0, i = n < e[1] ? e[1] - n : e[3] < n ? n - e[3] : 0, r * r + i * i;
}
function u(e, t) {
	return f(e, t[0], t[1]);
}
function d(e, t) {
	return e[0] <= t[0] && t[2] <= e[2] && e[1] <= t[1] && t[3] <= e[3];
}
function f(e, t, n) {
	return e[0] <= t && t <= e[2] && e[1] <= n && n <= e[3];
}
function p(e, t) {
	let n = e[0], r = e[1], a = e[2], o = e[3], s = t[0], c = t[1], l = i.UNKNOWN;
	return s < n ? l |= i.LEFT : s > a && (l |= i.RIGHT), c < r ? l |= i.BELOW : c > o && (l |= i.ABOVE), l === i.UNKNOWN && (l = i.INTERSECTING), l;
}
function m() {
	return [
		Infinity,
		Infinity,
		-Infinity,
		-Infinity
	];
}
function h(e, t, n, r, i) {
	return i ? (i[0] = e, i[1] = t, i[2] = n, i[3] = r, i) : [
		e,
		t,
		n,
		r
	];
}
function g(e) {
	return h(Infinity, Infinity, -Infinity, -Infinity, e);
}
function _(e, t) {
	let n = e[0], r = e[1];
	return h(n, r, n, r, t);
}
function v(e, t, n, r, i) {
	return S(g(i), e, t, n, r);
}
function y(e, t) {
	return e[0] == t[0] && e[2] == t[2] && e[1] == t[1] && e[3] == t[3];
}
function b(e, t) {
	return t[0] < e[0] && (e[0] = t[0]), t[2] > e[2] && (e[2] = t[2]), t[1] < e[1] && (e[1] = t[1]), t[3] > e[3] && (e[3] = t[3]), e;
}
function x(e, t) {
	t[0] < e[0] && (e[0] = t[0]), t[0] > e[2] && (e[2] = t[0]), t[1] < e[1] && (e[1] = t[1]), t[1] > e[3] && (e[3] = t[1]);
}
function S(e, t, n, r, i) {
	for (; n < r; n += i) C(e, t[n], t[n + 1]);
	return e;
}
function C(e, t, n) {
	e[0] = Math.min(e[0], t), e[1] = Math.min(e[1], n), e[2] = Math.max(e[2], t), e[3] = Math.max(e[3], n);
}
function w(e, t) {
	let n;
	return n = t(E(e)), n || (n = t(D(e)), n) || (n = t(I(e)), n) || (n = t(F(e)), n) ? n : !1;
}
function T(e) {
	let t = 0;
	return z(e) || (t = L(e) * M(e)), t;
}
function E(e) {
	return [e[0], e[1]];
}
function D(e) {
	return [e[2], e[1]];
}
function O(e) {
	return [(e[0] + e[2]) / 2, (e[1] + e[3]) / 2];
}
function k(e, t) {
	let n;
	if (t === "bottom-left") n = E(e);
	else if (t === "bottom-right") n = D(e);
	else if (t === "top-left") n = F(e);
	else if (t === "top-right") n = I(e);
	else throw Error("Invalid corner");
	return n;
}
function A(e, t, n, r, i) {
	let [a, o, s, c, l, u, d, f] = j(e, t, n, r);
	return h(Math.min(a, s, l, d), Math.min(o, c, u, f), Math.max(a, s, l, d), Math.max(o, c, u, f), i);
}
function j(e, t, n, r) {
	let i = t * r[0] / 2, a = t * r[1] / 2, o = Math.cos(n), s = Math.sin(n), c = i * o, l = i * s, u = a * o, d = a * s, f = e[0], p = e[1];
	return [
		f - c + d,
		p - l - u,
		f - c - d,
		p - l + u,
		f + c - d,
		p + l + u,
		f + c + d,
		p + l - u,
		f - c + d,
		p - l - u
	];
}
function M(e) {
	return e[3] - e[1];
}
function N(e, t, n) {
	let r = n || m();
	return R(e, t) ? (r[0] = e[0] > t[0] ? e[0] : t[0], r[1] = e[1] > t[1] ? e[1] : t[1], r[2] = e[2] < t[2] ? e[2] : t[2], r[3] = e[3] < t[3] ? e[3] : t[3]) : g(r), r;
}
function P(e, t) {
	if (!R(e, t)) return [e.slice()];
	if (d(t, e)) return [];
	let [n, r, i, a] = e, o = Math.max(n, t[0]), s = Math.max(r, t[1]), c = Math.min(i, t[2]), l = Math.min(a, t[3]), u = [];
	return o > n && u.push([
		n,
		r,
		o,
		a
	]), c < i && u.push([
		c,
		r,
		i,
		a
	]), s > r && u.push([
		o,
		r,
		c,
		s
	]), l < a && u.push([
		o,
		l,
		c,
		a
	]), u;
}
function F(e) {
	return [e[0], e[3]];
}
function I(e) {
	return [e[2], e[3]];
}
function L(e) {
	return e[2] - e[0];
}
function R(e, t) {
	return e[0] <= t[2] && e[2] >= t[0] && e[1] <= t[3] && e[3] >= t[1];
}
function z(e) {
	return e[2] < e[0] || e[3] < e[1];
}
function B(e, t) {
	return t ? (t[0] = e[0], t[1] = e[1], t[2] = e[2], t[3] = e[3], t) : e;
}
function V(e, t, n) {
	let r = !1, a = p(e, t), o = p(e, n);
	if (a === i.INTERSECTING || o === i.INTERSECTING) r = !0;
	else {
		let s = e[0], c = e[1], l = e[2], u = e[3], d = t[0], f = t[1], p = n[0], m = n[1], h = (m - f) / (p - d), g, _;
		o & i.ABOVE && !(a & i.ABOVE) && (g = p - (m - u) / h, r = g >= s && g <= l), !r && o & i.RIGHT && !(a & i.RIGHT) && (_ = m - (p - l) * h, r = _ >= c && _ <= u), !r && o & i.BELOW && !(a & i.BELOW) && (g = p - (m - c) / h, r = g >= s && g <= l), !r && o & i.LEFT && !(a & i.LEFT) && (_ = m - (p - s) * h, r = _ >= c && _ <= u);
	}
	return r;
}
function H(e, t, n, r) {
	if (z(e)) return g(n);
	let i = [];
	if (r !== void 0 && r > 1) {
		let t = e[2] - e[0], n = e[3] - e[1];
		for (let a = 0; a < r; ++a) i.push(e[0] + t * a / r, e[1], e[2], e[1] + n * a / r, e[2] - t * a / r, e[3], e[0], e[3] - n * a / r);
	} else i = [
		e[0],
		e[1],
		e[2],
		e[1],
		e[2],
		e[3],
		e[0],
		e[3]
	];
	t(i, i, 2);
	let a = [], s = [];
	for (let e = 0, t = i.length; e < t; e += 2) a.push(i[e]), s.push(i[e + 1]);
	return o(a, s, n);
}
function U(e, t) {
	let n = t.getExtent(), r = O(e);
	if (t.canWrapX() && (r[0] < n[0] || r[0] >= n[2])) {
		let t = L(n), i = Math.floor((r[0] - n[0]) / t) * t;
		e[0] -= i, e[2] -= i;
	}
	return e;
}
function W(e, t, n) {
	if (t.canWrapX()) {
		let r = t.getExtent();
		if (!isFinite(e[0]) || !isFinite(e[2])) return [[
			r[0],
			e[1],
			r[2],
			e[3]
		]];
		U(e, t);
		let i = L(r);
		if (L(e) > i && !n) return [[
			r[0],
			e[1],
			r[2],
			e[3]
		]];
		if (e[0] < r[0]) return [[
			e[0] + i,
			e[1],
			r[2],
			e[3]
		], [
			r[0],
			e[1],
			e[2],
			e[3]
		]];
		if (e[2] > r[2]) return [[
			e[0],
			e[1],
			r[2],
			e[3]
		], [
			r[0],
			e[1],
			e[2] - i,
			e[3]
		]];
	}
	return [e];
}
function G(e, t) {
	let n = [e];
	for (let e = 0, r = t.length; e < r && n.length > 0; ++e) {
		let r = [];
		for (let i = 0, a = n.length; i < a; ++i) r.push(...P(n[i], t[e]));
		n = r;
	}
	return n;
}
export { F as A, i as B, O as C, M as D, A as E, z as F, n as H, B as I, G as L, L as M, R as N, N as O, V as P, W as R, D as S, P as T, r as U, e as V, x as _, l as a, T as b, f as c, h as d, g as f, b as g, y as h, c as i, I as j, j as k, p as l, v as m, a as n, u as o, _ as p, s as r, d as s, H as t, m as u, S as v, k as w, E as x, w as y, U as z };
