import { crc32, deflateSync } from "node:zlib";

// Panel colours are sent as small pictures. Phone browsers in dark mode recolour plain
// backgrounds but leave pictures alone, so the bags always stay visible on their panels.
export async function GET(_: Request, { params }: { params: Promise<{ hex: string }> }) {
  const { hex } = await params;
  if (!/^[0-9a-f]{6}$/i.test(hex)) return new Response("Not found", { status: 404 });
  const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const size = 256;
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0, o = 0; y < size; y++) {
    raw[o++] = 0;
    for (let x = 0; x < size; x++) {
      const n = (x * 31 + y * 17 + ((x * y) % 7)) % 97 === 0 ? 1 : 0; // tiny grain, not visible
      for (const c of rgb) raw[o++] = Math.max(0, c - n);
    }
  }
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(8);
    out.writeUInt32BE(data.length, 0);
    out.writeUInt32BE(crc32(body), 4);
    return Buffer.concat([out.subarray(0, 4), body, out.subarray(4)]);
  };
  const head = Buffer.from([0, 0, 1, 0, 0, 0, 1, 0, 8, 2, 0, 0, 0]);
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=31536000, immutable" } });
}
