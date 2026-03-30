import type { ScanConfig } from './types'

export async function scanCanvas(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  page: Blob,
  config: ScanConfig,
  noise: Blob,
  signal?: AbortSignal
): Promise<void> {
  if (signal?.aborted) {
    throw new Error('Aborted')
  }

  const imgPromise = createImageBitmap(page)
  const noiseImagePromise = createImageBitmap(noise)

  // Note: Hack to get around TS error
  const ctx = canvas.getContext('2d') as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
  if (!ctx) {
    throw new Error('Canvas not supported')
  }

  // load blob into image
  const img = await imgPromise
  if (signal?.aborted) {
    throw new Error('Aborted')
  }

  const width = img.width
  const height = img.height

  canvas.width = width
  canvas.height = height

  // fill white
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, width, height)

  // add blur
  ctx.filter = `blur(${config.blur}px)`
  if (config.colorspace === 'gray') {
    ctx.filter += ' grayscale(1)'
  }

  // add brightness
  ctx.filter += ` brightness(${config.brightness})`

  // modify yellowish
  ctx.filter += ` sepia(${config.yellowish})`

  // add contrast
  ctx.filter += ` contrast(${config.contrast})`

  // rotate
  ctx.translate(width / 2, height / 2)
  ctx.rotate(((config.rotate + config.rotate_var * Math.random()) * Math.PI) / 180)
  ctx.translate(-width / 2, -height / 2)

  ctx.drawImage(img, 0, 0)

  const noiseImage = await noiseImagePromise
  ctx.drawImage(noiseImage, 0, 0, width, height)

  if (config.border) {
    ctx.strokeStyle = 'black'
    ctx.lineWidth = 1
    ctx.strokeRect(0, 0, width, height)
  }

  // reset transform & filter before overlays
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.filter = 'none'

  // --- Watermark overlay ---
  if (config.watermark?.enabled) {
    const wm = config.watermark
    ctx.save()
    ctx.globalAlpha = wm.opacity
    ctx.translate(width / 2, height / 2)
    ctx.rotate((wm.rotation * Math.PI) / 180)

    if (wm.type === 'text' && wm.text) {
      const fontSize = Math.round((wm.fontSize / 100) * Math.min(width, height))
      ctx.font = `bold ${fontSize}px Arial`
      ctx.fillStyle = '#555555'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const diagonal = Math.sqrt(width * width + height * height)
      const step = fontSize * 3
      for (let offsetY = -diagonal; offsetY < diagonal; offsetY += step) {
        ctx.fillText(wm.text, 0, offsetY)
      }
    } else if (wm.type === 'image' && wm.image) {
      const wmImg = await loadBase64Image(wm.image)
      const wmW = wmImg.width * 0.4
      const wmH = wmImg.height * (wmW / wmImg.width)
      ctx.drawImage(wmImg, -wmW / 2, -wmH / 2, wmW, wmH)
    }

    ctx.restore()
  }

  // --- Stamp / Signature overlay ---
  if (config.stamp?.enabled && config.stamp.image) {
    const stamp = config.stamp
    const stampImg = await loadBase64Image(stamp.image!)
    const stampW = width * stamp.scale
    const stampH = stampImg.height * (stampW / stampImg.width)
    const stampX = (stamp.x / 100) * width - stampW / 2
    const stampY = (stamp.y / 100) * height - stampH / 2

    ctx.save()
    ctx.globalAlpha = stamp.opacity
    ctx.drawImage(stampImg, stampX, stampY, stampW, stampH)
    ctx.restore()
  }
}

function loadBase64Image(dataURL: string): Promise<ImageBitmap> {
  return new Promise((resolve, reject) => {
    fetch(dataURL)
      .then((r) => r.blob())
      .then((blob) => createImageBitmap(blob))
      .then(resolve)
      .catch(reject)
  })
}
