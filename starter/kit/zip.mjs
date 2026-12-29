import { crc32, deflateRawSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
/** A plain zip file, without extra packages. Files carry the real date, because PHP servers keep running old code when a new file has the same date. */
export const zip = (out, files) => {
  const parts = [], dir = [], t = new Date(); let at = 0;
  const time = (t.getHours() << 11) | (t.getMinutes() << 5) | (t.getSeconds() >> 1), date = ((t.getFullYear() - 1980) << 9) | ((t.getMonth() + 1) << 5) | t.getDate();
  for (const [name, data] of files) {
    const body = deflateRawSync(data), n = Buffer.from(name), h = Buffer.alloc(30), c = Buffer.alloc(46), crc = crc32(data);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x800, 6); h.writeUInt16LE(8, 8); h.writeUInt16LE(time, 10); h.writeUInt16LE(date, 12); h.writeUInt32LE(crc, 14); h.writeUInt32LE(body.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); h.copy(c, 6, 4, 30); c.writeUInt32LE(at, 42);
    parts.push(h, n, body); dir.push(c, n); at += 30 + n.length + body.length;
  }
  const d = Buffer.concat(dir), e = Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(d.length, 12); e.writeUInt32LE(at, 16);
  writeFileSync(out, Buffer.concat([...parts, d, e]));
};
