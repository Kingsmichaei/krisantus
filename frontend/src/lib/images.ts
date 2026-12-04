/**
 * Image helpers. Supplied business photos live in /public/images/services and are served from the
 * website's own assets. Where a smaller "-640" variant exists it is offered through srcset.
 */
const WITH_SMALL_VARIANT = new Set(['/images/services/fire-safety-poster.webp'])

export function imageSrcSet(path: string): string | undefined {
  if (!WITH_SMALL_VARIANT.has(path)) return undefined
  return `${path.replace(/\.webp$/, '-640.webp')} 640w, ${path} 1600w`
}
