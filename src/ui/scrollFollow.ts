export interface FollowRect {
  top: number;
  bottom: number;
}

export function shouldFollow(rect: FollowRect, viewportHeight: number, topbarHeight = 0): boolean {
  return rect.top < topbarHeight || rect.bottom > viewportHeight;
}

export function followElement(element: HTMLElement | null, block: ScrollLogicalPosition = 'nearest'): void {
  if (!element) return;
  const topbarHeight = document.documentElement.classList.contains('topbar-unpinned')
    ? 0
    : Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-height')) || 0;
  if (shouldFollow(element.getBoundingClientRect(), window.innerHeight, topbarHeight)) {
    element.scrollIntoView({ block, behavior: 'auto' });
  }
}
