const backTop = document.querySelector('[data-back-top]');
document.querySelectorAll('.price-list table').forEach(table => {
	const headers = table.tHead.rows[0].cells;
	table.setAttribute('role', 'table');
	for (const section of [table.tHead, ...table.tBodies]) {
		section.setAttribute('role', 'rowgroup');
		for (const row of section.rows) {
			row.setAttribute('role', 'row');
			for (const cell of row.cells) {
				const isHeading = cell.tagName === 'TH';
				cell.setAttribute('role', isHeading ? 'columnheader' : 'cell');
				if (isHeading || cell.cellIndex < 2) continue;
				const label = document.createElement('span');
				label.className = 'price-list__label';
				label.setAttribute('aria-hidden', 'true');
				label.textContent = headers[cell.cellIndex].textContent.trim();
				if (!cell.textContent.trim() && !cell.children.length) {
					const empty = document.createElement('span');
					empty.className = 'price-list__label';
					empty.textContent = '—';
					cell.append(empty);
				}
				cell.prepend(label);
			}
		}
	}
	table.closest('.price-list').classList.add('price-list--cards');
});
const navigation = document.querySelector('[data-site-navigation]');
if (navigation) {
	const toggle = navigation.querySelector('.menu-toggle');
	const setOpen = open => {
		navigation.dataset.menuOpen = String(open);
		toggle.setAttribute('aria-expanded', String(open));
	};
	toggle.hidden = false;
	setOpen(false);
	toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
	document.addEventListener('pointerdown', event => {
		if (toggle.getAttribute('aria-expanded') === 'true' && !navigation.contains(event.target)) {
			setOpen(false);
		}
	});
	matchMedia('(max-width: 951px)').addEventListener('change', () => setOpen(false));
	navigation.addEventListener('keydown', event => {
		if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
			setOpen(false);
			toggle.focus();
		}
	});
}
if (backTop) {
	const update = () => { backTop.hidden = window.scrollY <= 100; };
	window.addEventListener('scroll', update, { passive: true });
	update();
	backTop.querySelector('a').addEventListener('click', event => {
		event.preventDefault();
		window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
	});
}
