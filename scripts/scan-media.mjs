import { promises as fs } from 'node:fs'
import path from 'node:path'

const ROOT_DIR = process.cwd()
const PUBLIC_MEDIA_DIR = path.join(ROOT_DIR, 'public', 'media')
const OUTPUT_MANIFEST = path.join(ROOT_DIR, 'src', 'data', 'media-manifest.json')

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'])
const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm'])

const PLACEHOLDER_CAPTIONS = [
  {
    fr: 'Un instant suspendu dans la lumière du jour.',
    vi: 'Một khoảnh khắc lặng yên trong ánh nắng dịu.',
  },
  {
    fr: 'Un sourire qui éclaire les souvenirs.',
    vi: 'Nụ cười làm bừng sáng cả miền ký ức.',
  },
  {
    fr: 'La douceur d’un moment partagé.',
    vi: 'Sự dịu dàng của những phút giây bên nhau.',
  },
  {
    fr: 'Comme une page de carnet qu’on relit avec tendresse.',
    vi: 'Như trang lưu bút khẽ mở lại bằng tất cả yêu thương.',
  },
  {
    fr: 'Petite étincelle de joie, gardée précieusement.',
    vi: 'Một tia nắng nhỏ của niềm vui, được cất giữ nâng niu.',
  },
  {
    fr: 'Là où le temps ralentit juste pour nous.',
    vi: 'Nơi thời gian như chậm lại chỉ để giữ trọn khoảnh khắc này.',
  },
]

function classifyOrientation(width, height) {
  if (!width || !height) return 'landscape'
  const ratio = width / height
  if (Math.abs(ratio - 1) <= 0.12) return 'square'
  return width > height ? 'landscape' : 'portrait'
}

function parsePngDimensions(buf) {
  if (buf.length < 24) return null
  if (buf.toString('ascii', 12, 16) !== 'IHDR') return null
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  }
}

function parseGifDimensions(buf) {
  if (buf.length < 10) return null
  return {
    width: buf.readUInt16LE(6),
    height: buf.readUInt16LE(8),
  }
}

function parseWebpDimensions(buf) {
  if (buf.length < 30) return null
  const chunk = buf.toString('ascii', 12, 16)
  if (chunk === 'VP8 ' && buf.length >= 30) {
    return {
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff,
    }
  }
  if (chunk === 'VP8L' && buf.length >= 25) {
    const bits = buf.readUInt32LE(21)
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1,
    }
  }
  if (chunk === 'VP8X' && buf.length >= 30) {
    return {
      width: (buf.readUIntLE(24, 3) & 0xffffff) + 1,
      height: (buf.readUIntLE(27, 3) & 0xffffff) + 1,
    }
  }
  return null
}

function readExifOrientation(buf, exifStart) {
  if (exifStart + 14 > buf.length) return 1
  if (buf.toString('ascii', exifStart, exifStart + 6) !== 'Exif\0\0') return 1
  const tiffStart = exifStart + 6
  const endian = buf.toString('ascii', tiffStart, tiffStart + 2)
  const le = endian === 'II'
  if (!le && endian !== 'MM') return 1

  const readU16 = (off) => (le ? buf.readUInt16LE(off) : buf.readUInt16BE(off))
  const readU32 = (off) => (le ? buf.readUInt32LE(off) : buf.readUInt32BE(off))

  const ifdOffset = readU32(tiffStart + 4)
  const ifdStart = tiffStart + ifdOffset
  if (ifdStart + 2 > buf.length) return 1

  const entries = readU16(ifdStart)
  for (let i = 0; i < entries; i++) {
    const entryOff = ifdStart + 2 + i * 12
    if (entryOff + 12 > buf.length) break
    const tag = readU16(entryOff)
    if (tag === 0x0112) {
      return readU16(entryOff + 8)
    }
  }
  return 1
}

function parseJpegDimensions(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null
  let offset = 2
  let exifOrientation = 1

  while (offset + 4 < buf.length) {
    if (buf[offset] !== 0xff) {
      offset += 1
      continue
    }
    const marker = buf[offset + 1]
    if (marker === 0xd8 || marker === 0xd9 || marker === 0x00 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2
      continue
    }
    const length = buf.readUInt16BE(offset + 2)
    if (length < 2 || offset + 2 + length > buf.length) break

    if (marker === 0xe1) {
      exifOrientation = readExifOrientation(buf, offset + 4)
    }

    const isSof =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf)

    if (isSof && offset + 9 < buf.length) {
      const height = buf.readUInt16BE(offset + 5)
      const width = buf.readUInt16BE(offset + 7)
      if (exifOrientation >= 5 && exifOrientation <= 8) {
        return { width: height, height: width }
      }
      return { width, height }
    }

    offset += 2 + length
  }
  return null
}

function parseMp4Dimensions(buf) {
  // Scan ISO BMFF boxes for 'tkhd' with non-zero width & height
  const results = []

  function scanBoxes(start, end) {
    let pos = start
    while (pos + 8 <= end) {
      let size = buf.readUInt32BE(pos)
      const type = buf.toString('ascii', pos + 4, pos + 8)
      let headerSize = 8
      if (size === 1) {
        if (pos + 16 > end) break
        size = Number(buf.readBigUInt64BE(pos + 8))
        headerSize = 16
      } else if (size === 0) {
        size = end - pos
      }
      if (size < headerSize || pos + size > end) break

      if (type === 'moov' || type === 'trak') {
        scanBoxes(pos + headerSize, pos + size)
      } else if (type === 'tkhd') {
        const version = buf[pos + headerSize]
        const matrixOff = version === 1 ? pos + headerSize + 52 : pos + headerSize + 40
        const dimsOff = version === 1 ? pos + headerSize + 88 : pos + headerSize + 76
        if (dimsOff + 8 <= pos + size) {
          const width = buf.readUInt32BE(dimsOff) >> 16
          const height = buf.readUInt32BE(dimsOff + 4) >> 16
          if (width > 0 && height > 0) {
            // Check 3x3 matrix (16.16 fixed point for a, b, u, c, d, v)
            const a = buf.readInt32BE(matrixOff) / 65536
            const b = buf.readInt32BE(matrixOff + 4) / 65536
            const c = buf.readInt32BE(matrixOff + 12) / 65536
            const d = buf.readInt32BE(matrixOff + 16) / 65536
            const isRotated90 = Math.abs(a) < 0.01 && Math.abs(d) < 0.01 && Math.abs(b) > 0.5 && Math.abs(c) > 0.5
            results.push(isRotated90 ? { width: height, height: width } : { width, height })
          }
        }
      }
      pos += size
    }
  }

  scanBoxes(0, buf.length)
  return results[0] ?? null
}

async function detectDimensions(filePath, ext, type) {
  try {
    if (type === 'image') {
      const handle = await fs.open(filePath, 'r')
      try {
        const buf = Buffer.alloc(65536)
        const { bytesRead } = await handle.read(buf, 0, buf.length, 0)
        const slice = buf.subarray(0, bytesRead)
        if (ext === '.png') return parsePngDimensions(slice)
        if (ext === '.gif') return parseGifDimensions(slice)
        if (ext === '.webp') return parseWebpDimensions(slice)
        if (ext === '.jpg' || ext === '.jpeg') return parseJpegDimensions(slice)
      } finally {
        await handle.close()
      }
    } else if (ext === '.mp4') {
      const stat = await fs.stat(filePath)
      // Read whole file if <= 50MB to reliably find moov atom (even when placed at end of file)
      if (stat.size <= 50 * 1024 * 1024) {
        const buf = await fs.readFile(filePath)
        return parseMp4Dimensions(buf)
      }
    }
  } catch {
    // Fallback to default orientation
  }
  return null
}

async function collectMediaFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await collectMediaFiles(fullPath)))
    } else if (entry.isFile()) {
      files.push(fullPath)
    }
  }
  return files
}

async function main() {
  await fs.mkdir(PUBLIC_MEDIA_DIR, { recursive: true })
  await fs.mkdir(path.dirname(OUTPUT_MANIFEST), { recursive: true })

  const allFiles = (await collectMediaFiles(PUBLIC_MEDIA_DIR)).sort((a, b) => a.localeCompare(b))
  const manifest = []

  let imageCount = 0
  let videoCount = 0

  for (const filePath of allFiles) {
    const ext = path.extname(filePath).toLowerCase()
    let type = null
    if (IMAGE_EXTENSIONS.has(ext)) type = 'image'
    else if (VIDEO_EXTENSIONS.has(ext)) type = 'video'
    if (!type) continue

    if (type === 'image') imageCount++
    else videoCount++

    const relPath = path.relative(PUBLIC_MEDIA_DIR, filePath).split(path.sep).join('/')
    const dims = await detectDimensions(filePath, ext, type)
    const orientation = classifyOrientation(dims?.width, dims?.height)
    const index = manifest.length
    const caption = PLACEHOLDER_CAPTIONS[index % PLACEHOLDER_CAPTIONS.length]

    manifest.push({
      id: `media-${String(index + 1).padStart(2, '0')}`,
      type,
      src: `./media/${relPath}`,
      orientation,
      captionFr: caption.fr,
      captionVi: caption.vi,
    })
  }

  await fs.writeFile(OUTPUT_MANIFEST, JSON.stringify(manifest, null, 2) + '\n', 'utf8')
  console.log(
    `Scanned ${manifest.length} media files (${imageCount} images, ${videoCount} videos) -> ${path.relative(ROOT_DIR, OUTPUT_MANIFEST)}`
  )
}

main().catch((err) => {
  console.error('Failed to scan media:', err)
  process.exit(1)
})
