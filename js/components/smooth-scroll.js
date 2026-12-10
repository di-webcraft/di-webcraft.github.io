export function initSmoothScroll() {
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
	let frame = 0;
	let target = window.scrollY;
	let previousTime = 0;
	const maximum = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
	const clamp = value => Math.max(0, Math.min(maximum(), value));
	function stop() {
		cancelAnimationFrame(frame);
		frame = 0;
		previousTime = 0;
		target = window.scrollY;
	}
	function tick(time) {
		const elapsed = previousTime ? Math.min(50, time - previousTime) : 16.67;
		previousTime = time;
		target = clamp(target);
		const distance = target - window.scrollY;
		if (Math.abs(distance) < 1) {
			window.scrollTo({ top: target, behavior: 'instant' });
			stop();
			return;
		}
		window.scrollTo({ top: window.scrollY + distance * (1 - Math.exp(-elapsed / 150)), behavior: 'instant' });
		frame = requestAnimationFrame(tick);
	}
	function hasLocalScroll(element, delta) {
		for (let node = element instanceof Element ? element : null; node && node !== document.body; node = node.parentElement) {
			if (node.matches('dialog,textarea,select,[contenteditable="true"]')) return true;
			if (!/(auto|scroll)/.test(getComputedStyle(node).overflowY) || node.scrollHeight <= node.clientHeight) continue;
			if ((delta < 0 && node.scrollTop > 0) || (delta > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1)) return true;
		}
		return false;
	}
	window.addEventListener('wheel', event => {
		if (reduced.matches || event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey || document.body.classList.contains('has-dialog') || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
			stop();
			return;
		}
		const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
		if (!delta || hasLocalScroll(event.target, delta)) { stop(); return; }
		if (!frame) target = window.scrollY;
		const next = clamp(target + delta);
		if (next === target && !frame) return;
		event.preventDefault();
		target = next;
		if (!frame) frame = requestAnimationFrame(tick);
	}, { passive: false });
	window.addEventListener('keydown', event => {
		if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Escape', 'Tab'].includes(event.key)) stop();
	});
	window.addEventListener('pointerdown', stop, { passive: true });
	window.addEventListener('touchstart', stop, { passive: true });
	window.addEventListener('resize', stop, { passive: true });
	window.addEventListener('hashchange', stop);
	window.addEventListener('popstate', stop);
	document.addEventListener('click', event => {
		if (event.target.closest('a,button')) stop();
	}, true);
	document.addEventListener('visibilitychange', stop);
	reduced.addEventListener('change', stop);
}
