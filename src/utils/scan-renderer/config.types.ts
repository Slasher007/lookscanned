export const colorspaces = ['gray', 'sRGB'] as const

export interface StampConfig {
  enabled: boolean
  image: string | null // base64 data URL
  opacity: number // 0–1
  x: number // % from left (0–100)
  y: number // % from top (0–100)
  scale: number // 0.1–2
}

export interface WatermarkConfig {
  enabled: boolean
  type: 'text' | 'image'
  text: string
  image: string | null // base64 data URL
  opacity: number // 0–1
  fontSize: number // px relative to page height
  rotation: number // degrees
}

export interface ScanConfig {
  rotate: number
  rotate_var: number
  colorspace: (typeof colorspaces)[number]
  blur: number
  noise: number
  border: boolean
  scale: number
  brightness: number
  yellowish: number
  contrast: number
  output_format: 'image/png' | 'image/jpeg'
  stamp: StampConfig
  watermark: WatermarkConfig
}
