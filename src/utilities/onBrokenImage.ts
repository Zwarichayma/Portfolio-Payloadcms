/**
 * Ref callback calling `onBroken` when an image inside the element has already failed.
 * `onError` alone misses failures that happen before React attaches its listeners.
 */
export const onBrokenImage = (onBroken: () => void) => (element: HTMLElement | null) => {
  const image = element?.querySelector('img')
  if (image?.complete && image.naturalWidth === 0 && image.currentSrc) onBroken()
}
