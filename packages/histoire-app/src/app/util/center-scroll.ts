/** Center overflowing content on both axes after its layout settles. */
export function centerScroll(element: HTMLElement): void {
  element.scrollLeft = (element.scrollWidth - element.clientWidth) / 2
  element.scrollTop = (element.scrollHeight - element.clientHeight) / 2
}
