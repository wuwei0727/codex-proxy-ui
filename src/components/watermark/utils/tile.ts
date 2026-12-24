import type { WatermarkFontType, WatermarkProps } from '../types'

export const defaultWatermarkContent = 'Codex Proxy UI'

function measureLines(ctx: CanvasRenderingContext2D, content: string | string[], font: WatermarkFontType) {
  const lines = Array.isArray(content)
    ? content
    : [content]
  const size = font.fontSize ?? 16
  const unit = Number.isFinite(Number(size))
    ? `${size}px`
    : size
  const style = font.fontStyle === 'none'
    ? 'normal'
    : font.fontStyle ?? 'normal'
  ctx.font = `${style} ${font.fontWeight ?? 'normal'} ${unit} ${font.fontFamily ?? 'sans-serif'}`
  ctx.textBaseline = font.textBaseline ?? 'hanging'
  const metrics = lines.map(text => ctx.measureText(text))
  const width = Math.max(1, ...metrics.map(m => m.width))
  // 按实际基线度量，避免中文、斜体或降部被裁掉。
  const ascent = Math.max(...metrics.map(m => m.fontBoundingBoxAscent ?? m.actualBoundingBoxAscent))
  const descent = Math.max(...metrics.map(m => m.fontBoundingBoxDescent ?? m.actualBoundingBoxDescent))
  const gap = font.fontGap ?? 3
  const lineHeight = Math.ceil(ascent + descent) + gap
  return {
    lines,
    width: Math.ceil(width),
    height: lineHeight * lines.length - gap,
    ascent,
    lineHeight,
    font: ctx.font,
  }
}

export function watermarkTile(props: WatermarkProps, image: HTMLImageElement | undefined, ratio: number) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx)
    return
  const font = props.font ?? {}
  const text = measureLines(ctx, props.content ?? defaultWatermarkContent, font)
  if (!image && !text.lines.some(Boolean))
    return
  const width = props.width ?? (image ? 120 : text.width)
  const height = props.height ?? (image ? 64 : text.height)
  if (width <= 0 || height <= 0)
    return
  const angle = (props.rotate ?? -22) * Math.PI / 180
  const cos = Math.abs(Math.cos(angle))
  const sin = Math.abs(Math.sin(angle))
  const [gapX, gapY] = props.gap ?? [100, 100]
  const stepX = Math.max(1, Math.ceil(width * cos + height * sin + gapX))
  const stepY = Math.max(1, Math.ceil(width * sin + height * cos + gapY))
  // 只生成一个平铺单元。第二列错开半行，上下两段在相邻单元中拼合。
  const scale = Math.min(ratio, 4096 / Math.max(stepX * 2, stepY))
  canvas.width = Math.ceil(stepX * 2 * scale)
  canvas.height = Math.ceil(stepY * scale)
  ctx.scale(canvas.width / (stepX * 2), canvas.height / stepY)
  ctx.font = text.font
  ctx.fillStyle = font.color ?? 'rgba(0,0,0,.15)'
  ctx.textAlign = font.textAlign ?? 'center'
  ctx.textBaseline = font.textBaseline ?? 'hanging'
  function draw(context: CanvasRenderingContext2D, x: number, y: number) {
    context.save()
    context.translate(x, y)
    context.rotate(angle)
    if (image) {
      context.drawImage(image, -width / 2, -height / 2, width, height)
    }
    else {
      const left = ['left', 'start'].includes(context.textAlign)
      const right = ['right', 'end'].includes(context.textAlign)
      const origin = left
        ? -width / 2
        : right
          ? width / 2
          : 0
      text.lines.forEach((line, i) => {
        context.fillText(line, origin, -text.height / 2 + text.ascent + i * text.lineHeight, width)
      })
    }
    context.restore()
  }
  draw(ctx, stepX / 2, stepY / 2)
  draw(ctx, stepX * 1.5, 0)
  draw(ctx, stepX * 1.5, stepY)
  return {
    url: canvas.toDataURL(),
    size: `${stepX * 2}px ${stepY}px`,
  }
}
