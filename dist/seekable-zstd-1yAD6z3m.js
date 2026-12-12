// node_modules/flatgeobuf/lib/mjs/seekable-zstd.js
var e = 2408770225, t;
function n(e) {
	return t ??= import("./index.web-pV46x6cr.js").then(async (t) => (await t.init(e), t)), t;
}
var r = class t {
	source;
	nocache;
	headers;
	wasmUrl;
	fileSize;
	frames;
	decompressedFrames = /* @__PURE__ */ new Map();
	decompressedSize;
	constructor(e, t, n, r, i, a, o) {
		this.source = e, this.fileSize = t, this.frames = n, this.decompressedSize = r, this.nocache = i, this.headers = a, this.wasmUrl = o;
	}
	static async open(n, r = !1, o = {}, s) {
		let c = await i(n, 9, r, o), { fileSize: l } = c;
		if (l < 17) throw Error("Invalid seekable Zstandard file: missing seek table");
		let u = c.bytes.byteLength - 9, d = new DataView(c.bytes.buffer, c.bytes.byteOffset + u, 9);
		if (d.getUint32(5, !0) !== e) throw Error("Invalid seekable Zstandard file: missing seekable magic");
		let f = d.getUint32(0, !0), p = d.getUint8(4);
		if (p & 124) throw Error("Unsupported seek table descriptor");
		let m = 8 + (p & 128 ? 4 : 0), h = f * m + 9;
		if (!Number.isSafeInteger(h) || h > 4294967295 || h > l - 8) throw Error("Invalid seekable Zstandard file: seek table is too large");
		let g = l - 8 - h, _ = 8 + h, v = g - c.start, y = v >= 0 ? c.bytes.subarray(v) : new Uint8Array(await a(n, g, _, l, r, o));
		if (y.byteLength !== _) throw Error("Invalid seekable Zstandard file: incomplete seek table");
		let b = new DataView(y.buffer, y.byteOffset, 8);
		if (b.getUint32(0, !0) !== 407710302) throw Error("Invalid seekable Zstandard file: invalid seek table frame");
		if (b.getUint32(4, !0) !== h) throw Error("Invalid seekable Zstandard file: invalid seek table size");
		let x = y.subarray(8), S = new DataView(x.buffer, x.byteOffset, x.byteLength);
		if (S.getUint32(x.byteLength - 9, !0) !== f || S.getUint8(x.byteLength - 5) !== p || S.getUint32(x.byteLength - 4, !0) !== e) throw Error("Invalid seekable Zstandard file: inconsistent seek table footer");
		let C = [], w = 0, T = 0;
		for (let e = 0; e < f; e++) {
			let t = e * m, n = S.getUint32(t, !0), r = S.getUint32(t + 4, !0);
			if (n === 0) throw Error("Invalid seekable Zstandard file: empty compressed frame");
			if (C.push({
				compressedOffset: w,
				compressedSize: n,
				decompressedOffset: T,
				decompressedSize: r
			}), w += n, T += r, !Number.isSafeInteger(w) || !Number.isSafeInteger(T)) throw Error("Invalid seekable Zstandard file: cumulative frame size is too large");
		}
		if (w !== g) throw Error("Invalid seekable Zstandard file: frame sizes do not match seek table offset");
		return new t(n, l, C, T, r, o, s);
	}
	async getRange(e, t, n) {
		if (!Number.isSafeInteger(e) || !Number.isSafeInteger(t) || e < 0 || t < 0) throw RangeError("Invalid decompressed byte range");
		if (t === 0 || e >= this.decompressedSize) return /* @__PURE__ */ new ArrayBuffer(0);
		let r = Math.min(e + t, this.decompressedSize);
		if (!Number.isSafeInteger(r)) throw RangeError("Invalid decompressed byte range");
		let i = new Uint8Array(r - e), a = 0;
		for (let t = 0; t < this.frames.length; t++) {
			let n = this.frames[t], o = n.decompressedOffset + n.decompressedSize;
			if (n.decompressedSize === 0 || o <= e || n.decompressedOffset >= r) continue;
			let s = await this.loadFrame(t, n), c = Math.max(e, n.decompressedOffset) - n.decompressedOffset, l = Math.min(r, o) - n.decompressedOffset;
			i.set(s.subarray(c, l), a), a += l - c;
		}
		if (a !== i.byteLength) throw Error("Invalid seekable Zstandard file: incomplete frame coverage");
		return i.buffer;
	}
	stream() {
		let e = 0;
		return new ReadableStream({ pull: async (t) => {
			for (; e < this.frames.length && this.frames[e].decompressedSize === 0;) e++;
			if (e >= this.frames.length) {
				t.close();
				return;
			}
			let n = e++;
			t.enqueue(await this.loadFrame(n, this.frames[n]));
		} });
	}
	async loadFrame(e, t) {
		let r = this.decompressedFrames.get(e);
		r || (r = (async () => {
			let e = new Uint8Array(await a(this.source, t.compressedOffset, t.compressedSize, this.fileSize, this.nocache, this.headers)), { decompress: r } = await n(this.wasmUrl), i = r(e, { defaultHeapSize: t.decompressedSize });
			if (i.byteLength !== t.decompressedSize) throw Error("Invalid seekable Zstandard file: frame size does not match seek table");
			return i;
		})(), this.decompressedFrames.set(e, r));
		try {
			return await r;
		} catch (t) {
			throw this.decompressedFrames.delete(e), t;
		}
	}
};
async function i(e, t, n, r) {
	if (e instanceof Uint8Array) {
		let n = Math.max(e.byteLength - t, 0);
		return {
			bytes: e.subarray(n),
			fileSize: e.byteLength,
			start: n
		};
	}
	let i = new Headers(r);
	i.set("Range", `bytes=-${t}`), n && i.set("Cache-Control", "no-cache, no-store");
	let a = await fetch(e, { headers: i });
	if (a.status !== 206) throw Error(`Server must support byte ranges (received HTTP ${a.status})`);
	let o = a.headers.get("Content-Range")?.match(/^bytes (\d+)-(\d+)\/(\d+)$/);
	if (!o) throw Error("Server did not provide a valid Content-Range for the seekable Zstandard file");
	let s = Number(o[1]), c = Number(o[2]), l = Number(o[3]);
	if (!Number.isSafeInteger(s) || !Number.isSafeInteger(c) || !Number.isSafeInteger(l) || l < 1 || c !== l - 1 || s !== Math.max(l - t, 0)) throw Error("Server returned an invalid suffix byte range");
	let u = new Uint8Array(await a.arrayBuffer());
	if (u.byteLength !== c - s + 1) throw Error("Server returned an incomplete byte range");
	return {
		bytes: u,
		fileSize: l,
		start: s
	};
}
async function a(e, t, n, r, i, a) {
	if (t < 0 || n < 0 || t + n > r) throw RangeError("Invalid compressed byte range");
	if (e instanceof Uint8Array) return new Uint8Array(e.subarray(t, t + n)).buffer;
	let o = new Headers(a);
	o.set("Range", `bytes=${t}-${t + n - 1}`), i && o.set("Cache-Control", "no-cache, no-store");
	let s = await fetch(e, { headers: o });
	if (s.status !== 206) throw Error(`Server must support byte ranges (received HTTP ${s.status})`);
	if (s.headers.get("Content-Range") !== `bytes ${t}-${t + n - 1}/${r}`) throw Error("Server returned an unexpected Content-Range");
	let c = await s.arrayBuffer();
	if (c.byteLength !== n) throw Error("Server returned an incomplete byte range");
	return c;
}
export { r as SeekableZstdReader };
