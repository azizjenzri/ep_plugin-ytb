import { deflateSync } from 'zlib'
import { writeFileSync, mkdirSync } from 'fs'

function makePng(size) {
  const width = size, height = size

  function u32be(n) {
    const b = Buffer.alloc(4)
    b.writeUInt32BE(n)
    return [...b]
  }

  function crc32(data) {
    const table = new Int32Array(256)
    for (let i = 0; i < 256; i++) {
      let c = i
      for (let k = 0; k < 8; k++) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      table[i] = c
    }
    let crc = 0xffffffff
    for (const b of data) crc = table[(crc ^ b) & 0xff] ^ (crc >>> 8)
    return (crc ^ 0xffffffff) >>> 0
  }

  function chunk(type, data) {
    const t = Buffer.from(type)
    const d = Buffer.from(data)
    const len = Buffer.alloc(4); len.writeUInt32BE(d.length)
    const crcBuf = Buffer.alloc(4)
    crcBuf.writeUInt32BE(crc32([...t, ...d]))
    return Buffer.concat([len, t, d, crcBuf])
  }

  const scanlines = []
  for (let y = 0; y < height; y++) {
    scanlines.push(0)
    for (let x = 0; x < width; x++) {
      const cx = x / width
      const cy = y / height
      const inTriangle =
        cx >= 0.25 && cx <= 0.80 &&
        cy >= 0.20 + (cx - 0.25) * (0.30 / 0.55) &&
        cy <= 0.80 - (cx - 0.25) * (0.30 / 0.55)
      if (inTriangle) {
        scanlines.push(220, 38, 38, 255)
      } else {
        scanlines.push(20, 20, 20, 255)
      }
    }
  }

  const raw = deflateSync(Buffer.from(scanlines))
  const sig = Buffer.from([137,80,78,71,13,10,26,10])
  const ihdr = chunk('IHDR', [...u32be(width), ...u32be(height), 8, 6, 0, 0, 0])
  const idat = chunk('IDAT', [...raw])
  const iend = chunk('IEND', [])
  return Buffer.concat([sig, ihdr, idat, iend])
}

mkdirSync('public/icons', { recursive: true })
mkdirSync('dist/icons', { recursive: true })
for (const size of [16, 48, 128]) {
  const png = makePng(size)
  writeFileSync(`public/icons/icon${size}.png`, png)
  writeFileSync(`dist/icons/icon${size}.png`, png)
  console.log(`icon${size}.png created`)
}
