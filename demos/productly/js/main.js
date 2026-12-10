for (const toggle of document.querySelectorAll('[data-menu-toggle]')) {
	const menu = document.getElementById(toggle.getAttribute('aria-controls'));
	function setExpanded(expanded) {
		toggle.setAttribute('aria-expanded', String(expanded));
	}

	document.addEventListener('click', event => {
		if (toggle.getAttribute('aria-expanded') !== 'true') return;
		if (toggle.contains(event.target) || menu.contains(event.target)) return;
		if (menu.contains(document.activeElement)) toggle.focus({ preventScroll: true });
		setExpanded(false);
	});

	toggle.addEventListener('click', () => setExpanded(toggle.getAttribute('aria-expanded') === 'false'));
	toggle.closest('header').addEventListener('keydown', event => {
		if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
		if (toggle.offsetWidth === 0) return;
		setExpanded(false);
		toggle.focus();
	});
	menu.addEventListener('click', event => {
		if (!event.target.closest('a') || toggle.offsetWidth === 0) return;
		setExpanded(false);
		toggle.focus({ preventScroll: true });
	});
}

for (const slider of document.querySelectorAll('[data-slider]')) {
	const viewport = slider.querySelector('[data-slider-viewport]');
	const track = viewport.firstElementChild;
	const pages = [...slider.querySelectorAll('[data-slider-page]')];
	const dots = [...slider.querySelectorAll('[data-slider-dot]')];
	const cards = pages.flatMap(page => [...page.children]);
	const mobile = window.matchMedia('(max-width: 680px)');
	const tablet = window.matchMedia('(max-width: 1163px)');
	const dotList = dots[0].parentElement.parentElement;
	let pageCount = pages.length;
	let cardsPerPage = cards.length / pages.length;
	let active = 0;
	let gesture;
	let suppressClick = false;

	function show(index) {
		const next = (index + pageCount) % pageCount;
		if (pages[active].contains(document.activeElement) && next !== active) {
			viewport.focus({ preventScroll: true });
		}
		active = next;
		track.style.transform = 'translateX(' + (-active * 100) + '%)';
		pages.forEach((page, position) => { page.inert = position !== active; });
		dots.forEach((dot, position) => dot.setAttribute('aria-pressed', String(position === active)));
	}

	function arrangeCards() {
		const perPage = mobile.matches ? 1 : tablet.matches ? 4 : 3;
		if (perPage === cardsPerPage) return;

		const firstVisible = active * cardsPerPage;
		const focused = document.activeElement;
		cardsPerPage = perPage;
		pageCount = Math.ceil(cards.length / perPage);
		while (pages.length < pageCount) {
			const page = pages[0].cloneNode(false);
			const item = dots[0].parentElement.cloneNode(true);
			const dot = item.firstElementChild;
			dot.textContent = pages.length + 1;
			dot.setAttribute('aria-label', 'Show articles ' + (pages.length + 1));
			pages.push(page);
			dots.push(dot);
			track.append(page);
			dotList.append(item);
		}
		cards.forEach((card, index) => pages[Math.floor(index / perPage)].append(card));
		dots.forEach((dot, index) => { dot.parentElement.hidden = index >= pageCount; });
		show(Math.floor(firstVisible / perPage));
		if (slider.contains(focused) && (focused !== document.activeElement || focused.closest('[hidden], [inert]'))) {
			viewport.focus({ preventScroll: true });
		}
	}

	mobile.addEventListener('change', arrangeCards);
	tablet.addEventListener('change', arrangeCards);
	arrangeCards();
	dotList.addEventListener('click', event => {
		const index = dots.indexOf(event.target);
		if (index !== -1 && index < pageCount) show(index);
	});
	slider.addEventListener('keydown', event => {
		if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
		event.preventDefault();
		show(active + (event.key === 'ArrowRight' ? 1 : -1));
	});
	viewport.addEventListener('dragstart', event => event.preventDefault());
	viewport.addEventListener('pointerdown', event => {
		if (!event.isPrimary || event.button !== 0) return;
		suppressClick = false;
		gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
	});
	window.addEventListener('pointerup', event => {
		if (gesture?.id !== event.pointerId) return;
		const dx = event.clientX - gesture.x;
		const dy = event.clientY - gesture.y;
		gesture = undefined;
		if (Math.abs(dx) < viewport.clientWidth / 5 || Math.abs(dx) <= Math.abs(dy)) return;
		suppressClick = true;
		show(active + (dx < 0 ? 1 : -1));
	});
	window.addEventListener('pointercancel', event => {
		if (gesture?.id === event.pointerId) gesture = undefined;
	});
	viewport.addEventListener('click', event => {
		if (!suppressClick || event.detail === 0) return;
		suppressClick = false;
		event.preventDefault();
		event.stopPropagation();
	}, true);
}
