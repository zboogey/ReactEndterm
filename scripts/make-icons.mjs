// Writes PWA icons (public/icons/icon-192.png, icon-512.png, maskable-512.png) with no dependencies.
// The mark: a rounded green square with a white "filled bar" — the progress-to-goal motif.
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}

function png(size, maskable) {
  const green = [31, 95, 74]
  const paper = [246, 245, 241]
  const white = [255, 255, 255]
  const r = maskable ? 0 : size * 0.22 // corner radius
  const pad = size * (maskable ? 0.3 : 0.24)
  const raw = Buffer.alloc((size * 3 + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0
    for (let x = 0; x < size; x++) {
      // rounded-rect mask
      const cx = Math.min(Math.max(x, r), size - 1 - r)
      const cy = Math.min(Math.max(y, r), size - 1 - r)
      const inside = (x - cx) ** 2 + (y - cy) ** 2 <= r * r
      let c = inside ? green : paper
      // outlined box with lower 55% filled
      const inBox = x >= pad && x < size - pad && y >= pad && y < size - pad
      const border = size * 0.045
      if (inside && inBox) {
        const edge = x < pad + border || x >= size - pad - border || y < pad + border || y >= size - pad - border
        const filled = y > pad + (size - 2 * pad) * 0.45
        if (edge || filled) c = white
      }
      const i = y * (size * 3 + 1) + 1 + x * 3
      raw[i] = c[0]
      raw[i + 1] = c[1]
      raw[i + 2] = c[2]
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 2 // RGB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

mkdirSync('public/icons', { recursive: true })
writeFileSync('public/icons/icon-192.png', png(192, false))
writeFileSync('public/icons/icon-512.png', png(512, false))
writeFileSync('public/icons/maskable-512.png', png(512, true))
writeFileSync('public/apple-touch-icon.png', png(180, true))
console.log('icons written')
