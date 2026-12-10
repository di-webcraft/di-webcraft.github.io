import { isRevealVisible, revealObserverOptions } from './viewport.js';

export function initMotion() {
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
	if (reduced.matches || !('IntersectionObserver' in window)) return;
	const animations = new Set();
	const ease = 'cubic-bezier(.16,1,.3,1)';
	function play(element, frames, options) {
		const animation = element.animate(frames, options);
		animations.add(animation);
		animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
		return animation;
	}
	function blinds(parent) {
		const cover = document.createElement('div');
		cover.className = 'motion-blinds';
		cover.setAttribute('aria-hidden', 'true');
		parent.append(cover);
		const jobs = [];
		for (let i = 0; i < 5; i++) {
			const strip = document.createElement('span');
			cover.append(strip);
			jobs.push(play(strip, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], {
				duration: 390, delay: i * 32, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'both'
			}).finished);
		}
		Promise.allSettled(jobs).then(() => cover.remove());
	}
	function splitHeading(heading) {
		heading.setAttribute('aria-label', heading.innerText.replace(/\s+/g, ' ').trim());
		const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
		const nodes = [];
		while (walker.nextNode()) nodes.push(walker.currentNode);
		for (const node of nodes) {
			const fragment = document.createDocumentFragment();
			for (const text of node.textContent.split(/(\s+)/)) {
				if (!text) continue;
				if (/^\s+$/.test(text)) { fragment.append(document.createTextNode(text)); continue; }
				const mask = document.createElement('span');
				mask.className = 'motion-word';
				mask.setAttribute('aria-hidden', 'true');
				const word = document.createElement('span');
				word.className = 'motion-word__text';
				word.textContent = text;
				mask.append(word);
				fragment.append(mask);
			}
			node.replaceWith(fragment);
		}
	}
	function revealHeading(heading) {
		heading.querySelectorAll('.motion-word__text').forEach((word, index) => play(word,
			[{ transform: 'translateY(112%) rotate(3deg)' }, { transform: 'translateY(0) rotate(0)' }],
			{ duration: 1000, delay: index * 65, easing: ease, fill: 'backwards' }
		));
	}
	const heroBottom = document.querySelector('.hero__bottom');
	heroBottom?.querySelectorAll(':scope > *').forEach((element, index) => {
		play(element, [{ opacity: 0 }, { opacity: 1 }], {
			duration: 1600, delay: 120 + index * 120, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards'
		});
	});
	const headings = [...document.querySelectorAll('main > section h1,main > section h2')];
	headings.forEach(splitHeading);
	const targets = new Map();
	function watch(selector, kind, delayStep = 0) {
		document.querySelectorAll(selector).forEach((element, index) => {
			if (targets.has(element)) return;
			targets.set(element, { kind, delay: Math.min(index % 4, 3) * delayStep });
			element.classList.add('viewport-reveal--pending');
			element.dataset.motionState = 'waiting';
		});
	}
	watch('main > section h1,main > section h2', 'heading');
	watch('.hero__screen', 'screen', 100);
	watch('.project-card__preview', 'project');
	watch('.hero__description,.section-heading__aside,.about__intro,.contact__description,.contact__brief > p', 'fade', 35);
	watch('.hero__actions > a,.work__more', 'button', 70);
	watch('.hero__code', 'pop', 65);
	watch('.hero__top > *,.eyebrow,.contact__location,.contact__brief li', 'wipe', 45);
	watch('.work__toolbar', 'toolbar');
	watch('.project-card__meta', 'caption');
	watch('.about__service', 'service');
	watch('.contact__card', 'contact');
	function sweep(element) {
		const mask = document.createElement('span');
		mask.className = 'block-sweep';
		mask.setAttribute('aria-hidden', 'true');
		const light = document.createElement('span');
		mask.append(light);
		element.append(mask);
		const animation = play(light, [
			{ transform: 'translateX(-110%)', opacity: 0 },
			{ transform: 'translateX(-25%)', opacity: 1, offset: .35 },
			{ transform: 'translateX(110%)', opacity: 0 }
		], { duration: 1000, delay: 100, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' });
		animation.finished.then(() => mask.remove(), () => mask.remove());
	}
	function enter(element, instant = false) {
		const item = targets.get(element);
		if (!item || element.dataset.motionState === 'entered') return;
		element.dataset.motionState = 'entered';
		element.classList.remove('viewport-reveal--pending');
		observer.unobserve(element);
		if (reduced.matches || instant) return;
		if (item.kind === 'heading') revealHeading(element);
		else if (item.kind === 'project') element.dispatchEvent(new CustomEvent('portfolio:reveal-card', { bubbles: true }));
		else if (item.kind === 'screen') play(element.querySelector('picture'),
			[{ opacity: 0, translate: '0 75px', scale: '.9', clipPath: 'inset(0 0 100% 0)' }, { opacity: 1, translate: '0 0', scale: '1', clipPath: 'inset(0 0 0 0)' }],
			{ duration: 900, delay: item.delay, easing: ease, fill: 'backwards' });
		else if (item.kind === 'service') {
			play(element, [
				{ opacity: 0, transform: 'perspective(1000px) rotateX(32deg) translateY(42px) scale(.94)', transformOrigin: 'center bottom' },
				{ opacity: 1, transform: 'perspective(1000px) rotateX(0) translateY(0) scale(1)', transformOrigin: 'center bottom' }
			], { duration: 900, easing: ease, fill: 'backwards' });
			sweep(element);
			play(element.querySelector('.about__number'), [{ opacity: 0, transform: 'translateY(18px) rotate(-12deg)' }, { opacity: 1, transform: 'translateY(0) rotate(0)' }], { duration: 500, easing: ease, fill: 'backwards' });
			play(element.querySelector('div'), [{ opacity: 0, translate: '26px 0' }, { opacity: 1, translate: '0 0' }], { duration: 700, delay: 70, easing: ease, fill: 'backwards' });
			play(element.querySelector('.icon'), [{ opacity: 0, transform: 'rotate(-65deg)' }, { opacity: 1, transform: 'rotate(0)' }], { duration: 650, delay: 140, easing: ease, fill: 'backwards' });
		} else if (item.kind === 'toolbar') {
			play(element, [{ opacity: 0 }, { opacity: 1 }], { duration: 800, easing: ease, fill: 'backwards' });
			element.querySelectorAll('.filter').forEach((filter, index) => play(filter, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: index * 45, easing: ease, fill: 'backwards' }));
			play(element.querySelector('.work__count'), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 180, fill: 'backwards' });
		} else {
			const effects = {
				fade: { frames: [{ opacity: 0 }, { opacity: 1 }], duration: 750 },
				button: { frames: [{ opacity: 0 }, { opacity: 1 }], duration: 650 },
				pop: { frames: [{ opacity: 0, scale: '.86' }, { opacity: 1, scale: '1.035', offset: .75 }, { opacity: 1, scale: '1' }], duration: 500 },
				wipe: { frames: [{ opacity: 0, clipPath: 'inset(0 100% 0 0)', translate: '-10px 0' }, { opacity: 1, clipPath: 'inset(0 0 0 0)', translate: '0 0' }], duration: 650 },
				caption: { frames: [{ opacity: 0 }, { opacity: 1 }], duration: 550 },
				contact: { frames: [{ opacity: 0 }, { opacity: 1 }], duration: 1000 }
			};
			if (item.kind === 'contact') sweep(element);
			const effect = element.matches('a,button') ? effects.fade : (effects[item.kind] || effects.fade);
			play(element, effect.frames, { duration: effect.duration, delay: item.delay, easing: ease, fill: 'backwards' });
		}
	}
	const observer = new IntersectionObserver(entries => entries.forEach(entry => {
		if (entry.isIntersecting && isRevealVisible(entry.target.getBoundingClientRect())) enter(entry.target);
	}), revealObserverOptions);
	targets.forEach((_, element) => observer.observe(element));
	document.addEventListener('focusin', event => {
		const pending = event.target.closest('.viewport-reveal--pending');
		if (pending && isRevealVisible(pending.getBoundingClientRect())) enter(pending, true);
	});
	const hoverJobs = new WeakMap();
	document.querySelectorAll('.hero__screen,.project-card__preview').forEach(button => {
		function glitch() {
			if (reduced.matches) return;
			const image = button.querySelector('picture');
			if (!image) return;
			hoverJobs.get(button)?.cancel();
			hoverJobs.set(button, play(image, [
				{ clipPath: 'inset(0 0 0 0)', translate: '0 0' },
				{ clipPath: 'inset(9% 0 42% 0)', translate: '3px 0', offset: .2 },
				{ clipPath: 'inset(0 0 0 0)', translate: '-2px 0', offset: .32 },
				{ clipPath: 'inset(42% 0 6% 0)', translate: '2px 0', offset: .48 },
				{ clipPath: 'inset(0 0 0 0)', translate: '0 0', offset: .7 },
				{ clipPath: 'inset(0 0 0 0)', translate: '0 0' }
			], { duration: 260, easing: 'steps(1,end)' }));
		}
		button.addEventListener('pointerenter', glitch);
		button.addEventListener('focus', glitch);
	});
	const hero = document.querySelector('.hero');
	const visual = document.querySelector('.hero__visual');
	let frame;
	let pointerX = 0;
	let pointerY = 0;
	function updateScene() {
		frame = undefined;
		if (!hero || !visual || reduced.matches) return;
		const rect = hero.getBoundingClientRect();
		if (rect.bottom <= 0 || rect.top >= innerHeight) return;
		const shift = Math.max(-35, Math.min(35, -rect.top * .07));
		visual.style.transform = `perspective(1000px) translate3d(0,${shift}px,0) rotateX(${-pointerY * 2}deg) rotateY(${pointerX * 3}deg)`;
	}
	function schedule() { if (frame === undefined && !reduced.matches) frame = requestAnimationFrame(updateScene); }
	hero?.addEventListener('pointermove', event => {
		if (event.pointerType === 'touch' || reduced.matches) return;
		const rect = hero.getBoundingClientRect();
		pointerX = (event.clientX - rect.left) / rect.width - .5;
		pointerY = (event.clientY - rect.top) / rect.height - .5;
		schedule();
	});
	hero?.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; schedule(); });
	window.addEventListener('scroll', schedule, { passive: true });
	const progress = document.createElement('div');
	progress.className = 'reading-progress';
	progress.setAttribute('aria-hidden', 'true');
	document.body.append(progress);
	let progressFrame;
	function updateProgress() {
		progressFrame = undefined;
		const distance = document.documentElement.scrollHeight - innerHeight;
		progress.style.transform = `scaleX(${distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0})`;
	}
	window.addEventListener('scroll', () => {
		if (progressFrame === undefined && !reduced.matches) progressFrame = requestAnimationFrame(updateProgress);
	}, { passive: true });
	const progressResize = new ResizeObserver(() => {
		if (progressFrame === undefined && !reduced.matches) progressFrame = requestAnimationFrame(updateProgress);
	});
	progressResize.observe(document.body);
	updateProgress();
	const dialog = document.querySelector('[data-project-dialog]');
	const dialogObserver = dialog ? new MutationObserver(() => {
		if (!dialog.open || reduced.matches) return;
		play(dialog, [{ opacity: .5, translate: '0 28px' }, { opacity: 1, translate: '0 0' }], { duration: 325, easing: ease });
		const image = dialog.querySelector('.project-dialog__image');
		image.querySelector('.motion-blinds')?.remove();
		blinds(image);
	}) : null;
	dialogObserver?.observe(dialog, { attributes: true, attributeFilter: ['open'] });
	reduced.addEventListener('change', () => {
		if (!reduced.matches) return;
		observer.disconnect();
		targets.forEach((_, element) => {
			element.classList.remove('viewport-reveal--pending');
			element.dataset.motionState = 'entered';
		});
		progressResize.disconnect();
		cancelAnimationFrame(progressFrame);
		progress.remove();
		animations.forEach(animation => animation.cancel());
		animations.clear();
		cancelAnimationFrame(frame);
		frame = undefined;
		if (visual) visual.style.removeProperty('transform');
		document.querySelectorAll('.motion-blinds').forEach(element => element.remove());
	});
}
