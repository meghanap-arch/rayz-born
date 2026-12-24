// Builds a turnable 3D bag from a product photo. No outside library.
// One hidden WebGL canvas draws every bag and the result is copied to the page, because
// browsers allow only a few 3D views at once and a shop page shows many.
// 1. cut the bag out of its plain background  2. give the cut-out a rounded thickness  3. draw it with WebGL
import { PHOTO_SERVER } from "@/config/site";

const M = 512; // size of the working mask

type Cut = { tex: HTMLCanvasElement; inside: Uint8Array; box: [number, number, number, number]; avg: [number, number, number]; aspect: number };

function load(src: string) {
  return new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image();
    i.crossOrigin = "anonymous";
    i.onload = () => ok(i);
    i.onerror = () => no(new Error("photo"));
    i.src = src.startsWith(PHOTO_SERVER) ? `${src}?v=3d` : src; // own address, so a copy cached without permission is not reused
  });
}

/** Finds the bag in the photo. Throws when the background is not plain enough. */
function cutOut(img: HTMLImageElement, TEX: number): Cut {
  const small = document.createElement("canvas");
  small.width = small.height = M;
  const sx = small.getContext("2d", { willReadFrequently: true })!;
  sx.fillStyle = "#fff";
  sx.fillRect(0, 0, M, M);
  sx.drawImage(img, 0, 0, M, M);
  const px = sx.getImageData(0, 0, M, M).data;
  const rim: number[] = [];
  for (let k = 0; k < M; k++) rim.push(k, k + M * (M - 1), k * M, k * M + M - 1);
  const mid = (c: number) => rim.map((i) => px[i * 4 + c]).sort((a, b) => a - b)[rim.length >> 1];
  const bg = [mid(0), mid(1), mid(2)];
  const far = (i: number) => Math.max(Math.abs(px[i * 4] - bg[0]), Math.abs(px[i * 4 + 1] - bg[1]), Math.abs(px[i * 4 + 2] - bg[2]));
  if (Math.min(...bg) < 200 || rim.filter((i) => far(i) < 26).length / rim.length < 0.86) throw new Error("background");

  const inside = new Uint8Array(M * M).fill(1);
  const flood = (seeds: number[], tol: number, seen: Uint8Array) => {
    const out: number[] = [];
    const stack = seeds.filter((i) => !seen[i] && far(i) < tol);
    stack.forEach((i) => (seen[i] = 1));
    while (stack.length) {
      const i = stack.pop()!;
      out.push(i);
      const x = i % M;
      for (const j of [x > 0 ? i - 1 : -1, x < M - 1 ? i + 1 : -1, i - M, i + M]) if (j >= 0 && j < M * M && !seen[j] && far(j) < tol) { seen[j] = 1; stack.push(j); }
    }
    return out;
  };
  const seen = new Uint8Array(M * M);
  flood(rim, 32, seen).forEach((i) => (inside[i] = 0));

  const bounds = (): Cut["box"] => {
    let a = M, b = M, c = 0, d = 0;
    for (let i = 0; i < M * M; i++) if (inside[i]) { const x = i % M, y = (i / M) | 0; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); }
    return [a, b, c + 1, d + 1];
  };
  // keep the bag, drop small marks around it
  const group = new Int32Array(M * M);
  const sizes = [0];
  for (let s = 0; s < M * M; s++) {
    if (!inside[s] || group[s]) continue;
    const id = sizes.length;
    let n = 0;
    const stack = [s];
    group[s] = id;
    while (stack.length) {
      const i = stack.pop()!;
      n++;
      const x = i % M;
      for (const j of [x > 0 ? i - 1 : -1, x < M - 1 ? i + 1 : -1, i - M, i + M]) if (j >= 0 && j < M * M && inside[j] && !group[j]) { group[j] = id; stack.push(j); }
    }
    sizes.push(n);
  }
  const big = Math.max(...sizes);
  for (let i = 0; i < M * M; i++) if (inside[i] && sizes[group[i]] < big * 0.04) inside[i] = 0;
  let box = bounds();
  // see-through gaps inside handles and straps: small ones only in the upper part, so white prints stay
  const limit = box[1] + (box[3] - box[1]) * 0.55;
  for (let i = 0; i < M * M; i++) {
    if (!inside[i] || seen[i] || far(i) > 9) continue;
    const hole = flood([i], 14, seen);
    if (hole.length > M * M * 0.02 || (hole.length > 360 && hole.every((k) => k / M < limit + 30))) hole.forEach((k) => (inside[k] = 0));
  }
  box = bounds();
  const area = inside.reduce((a, b) => a + b, 0) / (M * M);
  if (area < 0.05 || area > 0.9) throw new Error("shape");

  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < M * M; i++) if (inside[i]) { r += px[i * 4]; g += px[i * 4 + 1]; b += px[i * 4 + 2]; n++; }
  const tex = document.createElement("canvas");
  tex.width = tex.height = TEX;
  tex.getContext("2d")!.drawImage(img, 0, 0, TEX, TEX);
  return { tex, inside, box, avg: [r / n / 255, g / n / 255, b / n / 255], aspect: img.naturalWidth / img.naturalHeight };
}

/** Distance from each point to the edge of the bag, then a rounded pillow height */
function heights(cut: Cut, depth: number) {
  const { inside, box, aspect } = cut;
  const d = new Float32Array(M * M);
  const ax = aspect, ay = 1, ad = Math.hypot(ax, ay); // real step lengths, the mask is squashed to a square
  for (let i = 0; i < M * M; i++) d[i] = inside[i] ? 1e6 : 0;
  const pull = (i: number, j: number, s: number) => { if (d[j] + s < d[i]) d[i] = d[j] + s; };
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
    const i = y * M + x;
    if (!x || !y || x === M - 1 || y === M - 1) { d[i] = Math.min(d[i], 1); continue; }
    pull(i, i - 1, ax); pull(i, i - M, ay); pull(i, i - M - 1, ad); pull(i, i - M + 1, ad);
  }
  for (let y = M - 2; y > 0; y--) for (let x = M - 2; x > 0; x--) {
    const i = y * M + x;
    pull(i, i + 1, ax); pull(i, i + M, ay); pull(i, i + M + 1, ad); pull(i, i + M - 1, ad);
  }
  const w = (box[2] - box[0]) * aspect, hgt = box[3] - box[1];
  const cap = Math.max(10, Math.min(w, hgt) * Math.min(0.17, depth * 1.6));
  const top = Math.min(w, hgt) * depth;
  let h = new Float32Array(M * M);
  for (let i = 0; i < M * M; i++) { const k = 1 - Math.min(Math.max(0, d[i] - 4), cap) / cap; h[i] = top * Math.sqrt(1 - k * k); }
  for (let pass = 0; pass < 5; pass++) {
    const o = new Float32Array(h);
    for (let y = 1; y < M - 1; y++) for (let x = 1; x < M - 1; x++) { const i = y * M + x; if (d[i] > 4) o[i] = (h[i] * 2 + h[i - 1] + h[i + 1] + h[i - M] + h[i + M]) / 6; }
    h = o;
  }
  return { h, d };
}

const VS = `attribute vec3 p;attribute vec3 n;attribute vec4 t;uniform mat4 m;uniform mat4 r;varying vec4 v;varying vec3 q;void main(){v=t;q=(r*vec4(n,0.)).xyz;gl_Position=m*vec4(p,1.);}`;
const FS = `precision highp float;varying vec4 v;varying vec3 q;uniform sampler2D a;uniform sampler2D k;uniform sampler2D b;uniform float side;uniform float hasBack;uniform vec4 fb;uniform vec4 bb;uniform vec3 avg;
void main(){float al=texture2D(k,v.xy).r;if(al<.3)discard;vec3 c;
if(side>0.)c=texture2D(a,v.zw).rgb;
else if(hasBack>0.){vec2 u=(v.zw-fb.xy)/fb.zw;u.x=1.-u.x;c=texture2D(b,bb.xy+clamp(u,.015,.985)*bb.zw).rgb;float w=smoothstep(.86,.97,min(c.r,min(c.g,c.b)));c=mix(c,avg,w);}
else c=mix(avg*.8,texture2D(a,v.zw,5.).rgb,.35);
vec3 n=normalize(q);float l=max(dot(n,normalize(vec3(.35,.55,.75))),0.);float s=pow(max(dot(reflect(-normalize(vec3(.35,.55,.75)),n),vec3(0,0,1)),0.),18.)*.1;
gl_FragColor=vec4(c*(.62+.5*l)+s,1.)*smoothstep(.3,.75,al);}`;

type Mat = Float32Array;
const mul = (a: Mat, b: Mat) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };

/** Turning is cheap, so a bag can be drawn on any number of canvases */
export type Bag3D = { draw: (to: HTMLCanvasElement, yaw: number, pitch: number, zoom: number) => void };

type Stage = { canvas: HTMLCanvasElement; gl: WebGLRenderingContext; prog: WebGLProgram; loc: (n: string) => WebGLUniformLocation | null };
let shared: Stage | null = null;
function stage(): Stage {
  if (shared && !shared.gl.isContextLost()) return shared;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) throw new Error("webgl");
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("shader");
  gl.useProgram(prog);
  const known: Record<string, WebGLUniformLocation | null> = {};
  const loc = (n: string) => (known[n] ??= gl.getUniformLocation(prog, n));
  gl.uniform1i(loc("a"), 0); gl.uniform1i(loc("k"), 1); gl.uniform1i(loc("b"), 2);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.enable(gl.SCISSOR_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  return (shared = { canvas, gl, prog, loc });
}

type Want = { front: string; back?: string; depth: number; small?: boolean; sharp?: boolean };
const kept = new Map<string, { bag: Promise<Bag3D & { free: () => void }>; users: number; timer?: ReturnType<typeof setTimeout> }>();
let line: Promise<unknown> = Promise.resolve();

/** Gives the 3D bag for a photo. The same bag shown twice is built once. Call `done` when it leaves the page. */
export function getBag(want: Want): { bag: Promise<Bag3D>; done: () => void } {
  const key = `${want.front}|${want.depth}|${want.small ? 1 : 0}${want.sharp ? "s" : ""}`;
  let k = kept.get(key);
  if (!k) {
    // one at a time, with a pause in between, so scrolling stays smooth
    const bag = want.small ? line.then(() => new Promise((ok) => setTimeout(ok, 30))).then(() => build(want)) : build(want);
    if (want.small) line = bag.catch(() => null);
    k = { bag, users: 0 };
    kept.set(key, k);
    bag.catch(() => kept.delete(key));
  }
  const mine = k;
  clearTimeout(mine.timer);
  mine.users++;
  return {
    bag: mine.bag,
    done: () => { if (--mine.users < 1) mine.timer = setTimeout(() => { if (kept.get(key) === mine) kept.delete(key); mine.bag.then((b) => b.free()).catch(() => null); }, 4000); },
  };
}

/** The photo server also has a 500 pixel copy of each photo, a fifth of the download */
const lighter = (src: string) => (src.startsWith(PHOTO_SERVER) ? src.replace("1000x1000", "500x500") : src);

async function build({ front, back, depth, small, sharp }: Want): Promise<Bag3D & { free: () => void }> {
  const { gl, prog, loc, canvas } = stage();
  const get = (src: string) => (small && !sharp && lighter(src) !== src ? load(lighter(src)).catch(() => load(src)) : load(src));
  const [fi, bi] = await Promise.all([get(front), back ? get(back).catch(() => null) : null]);
  const TEX = small && !sharp ? 512 : 1024, points = small ? 14000 : 60000; // 65,000 is the most an old phone can draw
  const f = cutOut(fi, TEX);
  let bk: Cut | null = null;
  if (bi) try { bk = cutOut(bi, TEX); } catch { /* the plain back is used */ }
  const { h, d } = heights(f, depth);

  // grid of points over the bag
  const [x0, y0, x1, y1] = f.box;
  const w = (x1 - x0) * f.aspect, tall = y1 - y0, unit = 1.7 / Math.max(w, tall);
  const cols = Math.round(Math.min(330, Math.sqrt((points * w) / tall))), rows = Math.floor(points / (cols + 1)) - 1;
  const read = (g: Float32Array, x: number, y: number) => { // smooth reading between mask points
    const a = Math.max(0, Math.min(M - 2, Math.floor(x))), b = Math.max(0, Math.min(M - 2, Math.floor(y))), u = Math.min(1, Math.max(0, x - a)), v = Math.min(1, Math.max(0, y - b)), i = b * M + a;
    return (g[i] * (1 - u) + g[i + 1] * u) * (1 - v) + (g[i + M] * (1 - u) + g[i + M + 1] * u) * v;
  };
  const at = (x: number, y: number) => read(h, x, y);
  const RIM = 11; // colours near the edge are taken from a little further in, so no background shows on the sides
  const make = (s: 1 | -1) => {
    const out = new Float32Array((rows + 1) * (cols + 1) * 10);
    let o = 0;
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
      const x = x0 + ((x1 - x0) * c) / cols, y = y0 + ((y1 - y0) * r) / rows, z = at(x, y);
      const gx = (at(x + 3, y) - at(x - 3, y)) / (6 * f.aspect), gy = (at(x, y + 3) - at(x, y - 3)) / 6, len = Math.hypot(gx, gy, 1);
      const dd = read(d, x, y);
      let tx = x, ty = y;
      if (dd < RIM) {
        const ux = read(d, x + 5, y) - read(d, x - 5, y), uy = read(d, x, y + 5) - read(d, x, y - 5), ul = Math.hypot(ux, uy) || 1;
        const sx = x + ((ux / ul) * (RIM - dd)) / f.aspect, sy = y + (uy / ul) * (RIM - dd);
        if (read(d, sx, sy) > dd) { tx = sx; ty = sy; }
      }
      out.set([((x - (x0 + x1) / 2) * f.aspect) * unit, -(y - (y0 + y1) / 2) * unit, s * z * unit, -gx / len, gy / len, s / len, x / M, y / M, tx / M, ty / M], o);
      o += 10;
    }
    return out;
  };
  const idx: number[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * (cols + 1) + c; idx.push(i, i + 1, i + cols + 1, i + 1, i + cols + 2, i + cols + 1); }

  const buf = ([1, -1] as const).map((s) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, make(s), gl.STATIC_DRAW); return b; });
  const order = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);

  // soft-edged mask, pulled in slightly so no white rim shows
  const mask = document.createElement("canvas");
  mask.width = mask.height = M;
  const mx = mask.getContext("2d")!, md = mx.createImageData(M, M);
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
    const i = y * M + x;
    let s = 0;
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) s += f.inside[Math.min(M * M - 1, Math.max(0, i + b * M + a))];
    const v = Math.max(0, Math.min(255, (s - 20) * 9)); // 49 points are counted
    md.data.set([v, v, v, 255], i * 4);
  }
  mx.putImageData(md, 0, 0);
  const texture = (n: number, src: HTMLCanvasElement) => {
    const tx = gl.createTexture(), kind = n === 1 ? gl.LUMINANCE : gl.RGB;
    gl.activeTexture(gl.TEXTURE0 + n);
    gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.texImage2D(gl.TEXTURE_2D, 0, kind, kind, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, n === 1 ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    return tx;
  };
  const pics = [texture(0, f.tex), texture(1, mask)];
  pics.push(bk ? texture(2, bk.tex) : pics[0]);
  const rect = (c: Cut) => [c.box[0] / M, c.box[1] / M, (c.box[2] - c.box[0]) / M, (c.box[3] - c.box[1]) / M];
  const fb = rect(f), bb = rect(bk ?? f), avg = f.avg, hasBack = bk ? 1 : 0, count = idx.length;
  f.tex.width = 0; if (bk) bk.tex.width = 0; // the pictures are on the graphics card now
  let freed = false;

  return {
    draw(to, yaw, pitch, zoom) {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const W = Math.round(to.clientWidth * dpr), HH = Math.round(to.clientHeight * dpr);
      if (freed || W < 2 || HH < 2) return;
      if (gl.isContextLost()) throw new Error("lost");
      if (to.width !== W || to.height !== HH) { to.width = W; to.height = HH; }
      if (canvas.width < W || canvas.height < HH) { canvas.width = Math.max(canvas.width, W); canvas.height = Math.max(canvas.height, HH); }
      gl.viewport(0, 0, W, HH);
      gl.scissor(0, 0, W, HH);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      pics.forEach((x, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, x); });
      gl.uniform1f(loc("hasBack"), hasBack);
      gl.uniform4fv(loc("fb"), fb); gl.uniform4fv(loc("bb"), bb); gl.uniform3fv(loc("avg"), avg);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
      const turn = mul(new Float32Array([1, 0, 0, 0, 0, cx, sx, 0, 0, -sx, cx, 0, 0, 0, 0, 1]), new Float32Array([cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1]));
      const view = new Float32Array(turn);
      view[14] = -4.6 / zoom;
      const fl = 4.2, a = W / HH, near = 0.1, farZ = 20;
      const m = mul(new Float32Array([fl / Math.max(1, a), 0, 0, 0, 0, fl * Math.min(1, a), 0, 0, 0, 0, (farZ + near) / (near - farZ), -1, 0, 0, (2 * farZ * near) / (near - farZ), 0]), view);
      gl.uniformMatrix4fv(loc("m"), false, m);
      gl.uniformMatrix4fv(loc("r"), false, turn);
      buf.forEach((b, i) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        (["p", "n", "t"] as const).forEach((name, k) => { const l = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k === 2 ? 4 : 3, gl.FLOAT, false, 40, k * 12); });
        gl.uniform1f(loc("side"), i ? -1 : 1);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      });
      const c = to.getContext("2d")!;
      c.clearRect(0, 0, W, HH);
      c.drawImage(canvas, 0, canvas.height - HH, W, HH, 0, 0, W, HH);
    },
    free: () => { freed = true; buf.forEach((b) => gl.deleteBuffer(b)); gl.deleteBuffer(order); new Set(pics).forEach((x) => gl.deleteTexture(x)); },
  };
}
