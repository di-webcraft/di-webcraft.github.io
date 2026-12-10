export const revealObserverOptions = { threshold: [0, .25, .5, .75, 1], rootMargin: '0px 0px -80px 0px' };

export function isRevealVisible(rect, width = innerWidth, height = innerHeight) {
	const visibleWidth = Math.max(0, Math.min(rect.right, width) - Math.max(rect.left, 0));
	const visibleHeight = Math.max(0, Math.min(rect.bottom, height - 80) - Math.max(rect.top, 0));
	return rect.width > 0 && rect.height > 0 && visibleWidth >= Math.min(rect.width, width) * .25 && visibleHeight >= Math.min(rect.height, height - 80) * .25;
}
