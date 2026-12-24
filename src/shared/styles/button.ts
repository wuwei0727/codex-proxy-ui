// 交给浏览器混色，使 var() 随当前主题作用域即时更新。
export function buttonColor(color: string, dark: boolean) {
  const tint = dark ? 'rgb(20 20 20)' : 'white'
  const shade = dark ? 'white' : 'rgb(20 20 20)'
  return {
    '--btn-color': color,
    '--btn-hover': `color-mix(in srgb, var(--btn-color), ${tint} 30%)`,
    '--btn-active': `color-mix(in srgb, var(--btn-color), ${shade} 20%)`,
    '--btn-muted': `color-mix(in srgb, var(--btn-color), ${tint} 50%)`,
    '--btn-subtle': `color-mix(in srgb, var(--btn-color), ${tint} 90%)`,
  }
}
