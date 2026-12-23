import { V as e, n as t } from "./extent-D4JpcwEn.js";
function n(e, t) {
	return r(e, t, []).join("");
}
function r(e, t, n) {
	if (e.nodeType == Node.CDATA_SECTION_NODE || e.nodeType == Node.TEXT_NODE) t ? n.push(String(e.nodeValue).replace(/(\r\n|\r|\n)/g, "")) : n.push(String(e.nodeValue));
	else {
		let i;
		for (i = e.firstChild; i; i = i.nextSibling) r(i, t, n);
	}
	return n;
}
function i(e) {
	return "documentElement" in e;
}
function a(e) {
	return new DOMParser().parseFromString(e, "application/xml");
}
function o(e, t) {
	return (function(n, r) {
		let i = e.call(t ?? this, n, r);
		i !== void 0 && r[r.length - 1].push(i);
	});
}
function s(e, t, n) {
	return (function(r, i) {
		let a = e.call(n ?? this, r, i);
		if (a !== void 0) {
			let e = i[i.length - 1], n = t === void 0 ? r.localName : t, o;
			n in e ? o = e[n] : (o = [], e[n] = o), o.push(a);
		}
	});
}
function c(e, t, n) {
	return (function(r, i) {
		let a = e.call(n ?? this, r, i);
		if (a !== void 0) {
			let e = i[i.length - 1], n = t === void 0 ? r.localName : t;
			e[n] = a;
		}
	});
}
function l(e, t, n) {
	n = n === void 0 ? {} : n;
	let r, i;
	for (r = 0, i = e.length; r < i; ++r) n[e[r] ?? ""] = t;
	return n;
}
function ee(e, t, n, r) {
	let i;
	for (i = t.firstElementChild; i; i = i.nextElementSibling) {
		let t = e[i.namespaceURI ?? ""];
		if (t !== void 0) {
			let e = t[i.localName];
			e !== void 0 && e.call(r, i, n);
		}
	}
}
function u(e, t, n, r, i) {
	return r.push(e), ee(t, n, r, i), r.pop();
}
var d = class {
	read(e) {
		if (!e) return null;
		if (typeof e == "string") {
			let t = a(e);
			return this.readFromDocument(t);
		}
		return i(e) ? this.readFromDocument(e) : this.readFromNode(e);
	}
	readFromDocument(e) {
		for (let t = e.firstChild; t; t = t.nextSibling) if (t.nodeType == Node.ELEMENT_NODE) return this.readFromNode(t);
		return null;
	}
	readFromNode(t) {
		e();
	}
}, f = "http://www.w3.org/1999/xlink";
function p(e) {
	return e.getAttributeNS(f, "href");
}
// node_modules/ol/format/xsd.js
function te(e) {
	return ne(n(e, !1));
}
function ne(e) {
	let t = /^\s*([+\-]?\d*\.?\d+(?:e[+\-]?\d+)?)\s*$/i.exec(e);
	if (t) return parseFloat(t[1]);
}
function m(e) {
	return re(n(e, !1));
}
function re(e) {
	let t = /^\s*(\d+)\s*$/.exec(e);
	if (t) return parseInt(t[1], 10);
}
function h(e) {
	return n(e, !1).trim();
}
// node_modules/ol/format/OWS.js
var g = [null, "http://www.opengis.net/ows/1.1"], ie = l(g, {
	ServiceIdentification: c(V),
	ServiceProvider: c(U),
	OperationsMetadata: c(z)
}), _ = class extends d {
	constructor() {
		super();
	}
	readFromNode(e) {
		return u({}, ie, e, []) || null;
	}
}, v = l(g, {
	DeliveryPoint: c(h),
	City: c(h),
	AdministrativeArea: c(h),
	PostalCode: c(h),
	Country: c(h),
	ElectronicMailAddress: c(h)
}), y = l(g, { Value: s(W) }), b = l(g, { AllowedValues: c(M) }), x = l(g, {
	Phone: c(B),
	Address: c(j)
}), S = l(g, { HTTP: c(L) }), C = l(g, {
	Get: s(I),
	Post: void 0
}), w = l(g, { DCP: c(F) }), T = l(g, { Operation: R }), E = l(g, {
	Voice: c(h),
	Facsimile: c(h)
}), D = l(g, { Constraint: s(N) }), O = l(g, {
	IndividualName: c(h),
	PositionName: c(h),
	ContactInfo: c(P)
}), k = l(g, {
	Abstract: c(h),
	AccessConstraints: c(h),
	Fees: c(h),
	Title: c(h),
	ServiceTypeVersion: c(h),
	ServiceType: c(h)
}), A = l(g, {
	ProviderName: c(h),
	ProviderSite: c(p),
	ServiceContact: c(H)
});
function j(e, t) {
	return u({}, v, e, t);
}
function M(e, t) {
	return u({}, y, e, t);
}
function N(e, t) {
	let n = e.getAttribute("name");
	if (n) return u({ name: n }, b, e, t);
}
function P(e, t) {
	return u({}, x, e, t);
}
function F(e, t) {
	return u({}, S, e, t);
}
function I(e, t) {
	let n = p(e);
	if (n) return u({ href: n }, D, e, t);
}
function L(e, t) {
	return u({}, C, e, t);
}
function R(e, t) {
	let n = e.getAttribute("name");
	if (!n) return;
	let r = u({}, w, e, t);
	if (!r) return;
	let i = t[t.length - 1];
	i[n] = r;
}
function z(e, t) {
	return u({}, T, e, t);
}
function B(e, t) {
	return u({}, E, e, t);
}
function V(e, t) {
	return u({}, k, e, t);
}
function H(e, t) {
	return u({}, O, e, t);
}
function U(e, t) {
	return u({}, A, e, t);
}
function W(e, t) {
	return h(e);
}
// node_modules/ol/format/WMTSCapabilities.js
var G = [null, "http://www.opengis.net/wmts/1.0"], K = [null, "http://www.opengis.net/ows/1.1"], q = l(G, { Contents: c(pe) }), J = class extends d {
	constructor() {
		super(), this.owsParser_ = new _();
	}
	readFromNode(e) {
		let t = e.getAttribute("version");
		t &&= t.trim();
		let n = this.owsParser_.readFromNode(e);
		return n ? (n.version = t, n = u(n, q, e, []), n || null) : null;
	}
}, Y = l(G, {
	Layer: s(me),
	TileMatrixSet: s(he)
}), ae = l(G, {
	Style: s(Z),
	Format: s(h),
	TileMatrixSetLink: s(ge),
	Dimension: s(_e),
	ResourceURL: s(ve)
}, l(K, {
	Title: c(h),
	Abstract: c(h),
	WGS84BoundingBox: c(Q),
	BoundingBox: s(ye),
	Identifier: c(h)
})), oe = l(G, { LegendURL: s(be) }, l(K, {
	Title: c(h),
	Identifier: c(h)
})), se = l(G, {
	TileMatrixSet: c(h),
	TileMatrixSetLimits: c(Se)
}), ce = l(G, { TileMatrixLimits: o(Ce) }), le = l(G, {
	TileMatrix: c(h),
	MinTileRow: c(m),
	MaxTileRow: c(m),
	MinTileCol: c(m),
	MaxTileCol: c(m)
}), ue = l(G, {
	Default: c(h),
	Value: s(h)
}, l(K, { Identifier: c(h) })), X = l(K, {
	LowerCorner: o($),
	UpperCorner: o($)
}), de = l(G, {
	WellKnownScaleSet: c(h),
	TileMatrix: s(xe)
}, l(K, {
	SupportedCRS: c(h),
	Identifier: c(h),
	BoundingBox: c(Q)
})), fe = l(G, {
	TopLeftCorner: c($),
	ScaleDenominator: c(te),
	TileWidth: c(m),
	TileHeight: c(m),
	MatrixWidth: c(m),
	MatrixHeight: c(m)
}, l(K, { Identifier: c(h) }));
function pe(e, t) {
	return u({}, Y, e, t);
}
function me(e, t) {
	return u({}, ae, e, t);
}
function he(e, t) {
	return u({}, de, e, t);
}
function Z(e, t) {
	let n = u({}, oe, e, t);
	if (n) return n.isDefault = e.getAttribute("isDefault") === "true", n;
}
function ge(e, t) {
	return u({}, se, e, t);
}
function _e(e, t) {
	return u({}, ue, e, t);
}
function ve(e, t) {
	let n = e.getAttribute("format"), r = e.getAttribute("template"), i = e.getAttribute("resourceType"), a = {};
	return n && (a.format = n), r && (a.template = r), i && (a.resourceType = i), a;
}
function Q(e, n) {
	let r = u([], X, e, n) ?? [];
	if (r.length == 2) return t(r);
}
function ye(e, n) {
	let r = e.getAttribute("crs"), i = u([], X, e, n) ?? [];
	if (i.length == 2) return {
		extent: t(i),
		crs: r
	};
}
function be(e, t) {
	let n = {};
	return n.format = e.getAttribute("format"), n.href = p(e), n;
}
function $(e, t) {
	let n = h(e);
	if (!n) return;
	let r = n.split(/\s+/);
	if (!r || r.length != 2) return;
	let i = +r[0], a = +r[1];
	if (!(isNaN(i) || isNaN(a))) return [i, a];
}
function xe(e, t) {
	return u({}, fe, e, t);
}
function Se(e, t) {
	return u([], ce, e, t);
}
function Ce(e, t) {
	return u({}, le, e, t);
}
export { J as default };
