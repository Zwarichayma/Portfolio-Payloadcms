/** Editors type the bare address: without `mailto:` the browser reads it as a page. */
export const toContactHref = (url: string) => {
  const value = url.trim()
  return /^[^\s@/:]+@[^\s@/]+\.[^\s@/]+$/.test(value) ? `mailto:${value}` : value
}
