import { isRevealVisible, revealObserverOptions } from './viewport.js';

export function initProjects() {
	const cards = [...document.querySelectorAll('[data-work-group]')];
	const filters = [...document.querySelectorAll('[data-filter]')];
	const more = document.querySelector('[data-show-all]');
	const counter = document.querySelector('[data-project-count]');
	let active = document.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter || 'all';
	let expanded = false;
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
	const grid = document.querySelector('[data-project-grid]');
	const transitions = new Set();
	let revision = 0;
	const covers = new Set();
	function cancelTransitions() {
		transitions.forEach(animation => animation.cancel());
		transitions.clear();
		queuedCards.clear();
		cardObserver.disconnect();
		covers.forEach(cover => cover.remove());
		covers.clear();
	}
	function play(element, keyframes, timing) {
		const animation = element.animate(keyframes, timing);
		transitions.add(animation);
		animation.finished.then(() => transitions.delete(animation), () => transitions.delete(animation));
		return animation;
	}
	async function update(animate = false, append = false) {
		const version = ++revision;
		cancelTransitions();
		const previous = new Set(cards.filter(card => !card.hidden));
		const matching = cards.filter(card => active === 'all' || card.dataset.workGroup === active);
		const visible = expanded ? matching : matching.slice(0, 6);
		grid?.setAttribute('aria-busy', 'true');
		if (animate && !append && !reduced.matches && grid && previous.size) {
			const exit = play(grid, [{ opacity: 1 }, { opacity: 0 }], {
				duration: 90, easing: 'ease-in-out', fill: 'forwards'
			});
			await Promise.allSettled([exit.finished]);
			if (version !== revision) return;
			exit.cancel();
		}
		if (version !== revision) return;
		cards.forEach(card => { card.hidden = !visible.includes(card); });
		if (more) { more.hidden = expanded || matching.length <= 6; more.firstChild.textContent = `All projects — ${matching.length} `; }
		if (counter) counter.textContent = `Projects: ${matching.length}`;
		document.querySelector('[data-empty]').hidden = matching.length !== 0;
		grid?.setAttribute('aria-busy', 'false');
		if (animate && !reduced.matches) revealCards(visible.filter(card => !append || !previous.has(card)));
	}
	const queuedCards = new Set();
	const cardObserver = new IntersectionObserver(entries => {
		for (const entry of entries) {
			if (!entry.isIntersecting || !queuedCards.has(entry.target)) continue;
			if (isRevealVisible(entry.target.querySelector('.project-card__preview').getBoundingClientRect())) revealCards([entry.target]);
		}
	}, revealObserverOptions);
	function revealCards(incoming) {
		if (reduced.matches) return;
		let order = 0;
		for (const card of incoming) {
			const preview = card.querySelector('.project-card__preview');
			const frame = card.querySelector('.project-card__frame');
			if (!preview || !frame || card.hidden) continue;
			if (!isRevealVisible(preview.getBoundingClientRect())) {
				queuedCards.add(card);
				cardObserver.observe(card);
				preview.classList.add('viewport-reveal--pending');
				continue;
			}
			queuedCards.delete(card);
			cardObserver.unobserve(card);
			preview.classList.remove('viewport-reveal--pending');
			card.dataset.viewportRevealed = 'true';
			const cover = document.createElement('div');
			cover.className = 'rolling-reveal';
			cover.setAttribute('aria-hidden', 'true');
			frame.append(cover);
			covers.add(cover);
			const cardOrder = order++;
			const delay = Math.min(cardOrder, 3) * 35;
			const jobs = [];
			const source = preview.querySelector('picture img');
			const frameRect = frame.getBoundingClientRect();
			const imageRect = source.getBoundingClientRect();
			const tileWidth = frame.clientWidth / 5;
			const tileHeight = frame.clientHeight / 3;
			const background = '#111722';
			for (let rowIndex = 0; rowIndex < 3; rowIndex++) {
				for (let columnIndex = 0; columnIndex < 5; columnIndex++) {
					const tile = document.createElement('span');
					tile.className = 'rolling-reveal__tile';
					const hinge = document.createElement('span');
					hinge.className = 'rolling-reveal__hinge';
					const face = document.createElement('span');
					face.className = 'rolling-reveal__image';
					face.style.backgroundColor = background;
					const fragment = document.createElement('img');
					fragment.src = source.currentSrc || source.src;
					fragment.alt = '';
					fragment.style.cssText = `position:absolute;max-width:none;width:${imageRect.width}px;height:${imageRect.height}px;left:${imageRect.left - frameRect.left - frame.clientLeft - columnIndex * tileWidth}px;top:${imageRect.top - frameRect.top - frame.clientTop - rowIndex * tileHeight}px;object-fit:cover;object-position:top;`;
					face.append(fragment);
					hinge.append(face);
					tile.append(hinge);
					cover.append(tile);
					jobs.push(play(hinge, [
						{ transform: 'rotateY(0deg)' },
						{ transform: 'rotateY(180deg)' }
					], {
						duration: 280, delay: delay + (rowIndex % 2 === 0 ? columnIndex : 4 - columnIndex) * 48 + rowIndex * 24,
						easing: 'cubic-bezier(.25,.1,.25,1)', fill: 'both'
					}).finished);
				}
			}
			Promise.allSettled(jobs).then(() => { cover.remove(); covers.delete(cover); });
		}
	}
	document.addEventListener('portfolio:reveal-card', event => {
		const card = event.target.closest('.project-card');
		if (card && !card.hidden && card.dataset.viewportRevealed !== 'true') revealCards([card]);
	});

	filters.forEach(button => button.addEventListener('click', () => {
		if (active === button.dataset.filter && !expanded) return;
		active = button.dataset.filter;
		expanded = false;
		filters.forEach(filter => { filter.classList.toggle('is-active', filter === button); filter.setAttribute('aria-pressed', String(filter === button)); });
		update(true);
	}));
	more?.addEventListener('click', () => {
		expanded = true;
		update(true, true);
	});
	reduced.addEventListener('change', () => {
		if (reduced.matches) update();
	});
	update();
	const dialog = document.querySelector('[data-project-dialog]');
	const demoLink = dialog.querySelector('[data-dialog-demo]');
	const contactLink = dialog.querySelector('[data-dialog-contact]');
	let opener;
	let projects;
	async function loadProjects() {
		if (projects) return projects;
		const response = await fetch(new URL('projects.json', document.baseURI));
		if (!response.ok) throw new Error('Project data unavailable');
		projects = await response.json();
		return projects;
	}
	document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', async () => {
		try {
			const project = (await loadProjects()).find(p => p.id === button.dataset.project);
			if (!project) return;
			opener = button;
			const showDemo = typeof project.demoUrl === 'string' && /^https:\/\//.test(project.demoUrl);
			demoLink.hidden = !showDemo;
			if (showDemo) demoLink.href = project.demoUrl;
			else demoLink.removeAttribute('href');
			demoLink.querySelector('[data-dialog-demo-label]').textContent = project.demoKind === 'live' ? 'View live site' : 'View live demo';
			contactLink.classList.toggle('button--primary', !showDemo);
			contactLink.classList.toggle('button--secondary', showDemo);
			dialog.querySelector('[data-dialog-title]').textContent = project.name;
			dialog.querySelector('[data-dialog-description]').textContent = project.description;
			dialog.querySelector('[data-dialog-category]').textContent = ({corporate:'Business website',landing:'Landing page',homepage:'Homepage',ecommerce:'E-commerce',experiments:'Experiment',presentation:'Web presentation'})[project.category];
			dialog.querySelector('[data-dialog-role]').textContent = project.role || 'Front-end development';
			dialog.querySelector('[data-dialog-year-row]').hidden = !project.year;
			dialog.querySelector('[data-dialog-year]').textContent = project.year || '';
			dialog.querySelector('[data-dialog-redesign-year-row]').hidden = !project.redesignYear;
			dialog.querySelector('[data-dialog-redesign-year]').textContent = project.redesignYear || '';
			dialog.querySelector('[data-dialog-details]').hidden = !project.overview;
			dialog.querySelector('[data-dialog-overview]').textContent = project.overview || '';
			const features = dialog.querySelector('[data-dialog-features]');
			features.hidden = !project.features?.length;
			features.replaceChildren();
			for (const feature of project.features || []) {
				const item = document.createElement('li');
				item.textContent = feature;
				features.append(item);
			}
			dialog.querySelector('[data-dialog-note]').textContent = project.overview ? project.note : project.previewKind === 'screenshot' ? 'Screenshot of the implemented website. A detailed project description and demo link will be added after the final selection.' : 'Project cover. Interface screenshots, project details and a demo link will be added later.';
			dialog.querySelector('[data-dialog-source]').srcset = `img/projects/${project.image}.webp`;
			const image = dialog.querySelector('[data-dialog-image]');
			image.src = `img/projects/${project.image}.jpg`;
			image.alt = `Website interface: ${project.name}`;
			dialog.showModal();
			document.body.classList.add('has-dialog');
		} catch {
			counter.textContent = 'Could not load the project details. Please try again.';
		}
	}));
	dialog.querySelector('[data-close-dialog]').addEventListener('click', () => dialog.close());
	contactLink.addEventListener('click', () => dialog.close());
	dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
	dialog.addEventListener('close', () => { document.body.classList.remove('has-dialog'); opener?.focus({ preventScroll: true }); });
}
