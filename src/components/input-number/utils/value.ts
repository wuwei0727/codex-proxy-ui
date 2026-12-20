function decimalPrecision(value: number) {
  const [coefficient, exponent = '0'] = String(value).split('e')
  return Math.max(0, (coefficient?.split('.')[1]?.length ?? 0) - Number(exponent))
}

function round(value: number, precision: number) {
  return precision <= 100
    ? Number(value.toFixed(precision))
    : value
}

export function addStep(value: number, step: number) {
  return round(value + step, Math.max(decimalPrecision(value), decimalPrecision(step)))
}

export function nearestStep(value: number, step: number) {
  const precision = decimalPrecision(step)
  // 先换算到同一整数单位，避免 0.15 / 0.1 略小于 1.5 时向下取整
  const scale = 10 ** Math.max(decimalPrecision(value), precision)
  const units = Math.round(value * scale) / Math.round(step * scale)
  return round(Math.round(Number.isFinite(units)
    ? units
    : value / step) * step, precision)
}
