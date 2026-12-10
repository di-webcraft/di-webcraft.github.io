export function initScrollTop() {
	const top = document.getElementById('top');
	if (!top) return;
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
	document.querySelectorAll('[data-scroll-top]').forEach(link => link.addEventListener('click', event => {
		if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		top.focus({ preventScroll: true });
		window.scrollTo({ top: 0, left: 0, behavior: reduced.matches ? 'instant' : 'smooth' });
		if (location.hash !== '#top') history.replaceState(history.state, '', '#top');
	}));
}
