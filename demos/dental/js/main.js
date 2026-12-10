const $ = window.jQuery;
const carousels = [
	['.specialists__items', '.prev', '.next', 5],
	['.our-clients__items', '.our-clients__prev', '.our-clients__next', 3],
	['.blogs__items', '.prev_dark', '.next_dark', 5],
	['.login__items', '.login__prev', '.login__next', 5]
];

for (const [selector, prevArrow, nextArrow, slidesToShow] of carousels) {
	const track = $(selector);
	track.children().wrap('<div></div>').css({ width: '100%', display: 'inline-block' });
	track.slick({ prevArrow, nextArrow, slidesToShow, variableWidth: true, speed: 300, rows: 0,
		responsive: selector === '.our-clients__items' ? [
			{ breakpoint: 681, settings: { slidesToShow: 1, variableWidth: false } }
		] : null });
}

$('.star').rateYo({ starWidth: '20px', normalFill: '#abadae', ratedFill: '#EC942C', readOnly: true });

const sortSelector = $('#sortSelector');
if (sortSelector.length) {
	const list = document.querySelector('.news__items');
	const cards = [...list.querySelectorAll('[data-name]')];
	sortSelector.styler();
	sortSelector.on('change', () => {
		const direction = sortSelector.val() === 'asc' ? 1 : -1;
		cards.sort((a, b) => direction * a.dataset.name.localeCompare(b.dataset.name));
		list.append(...cards);
	});
}

for (const toggle of document.querySelectorAll('[data-menu-toggle]')) {
	const menu = toggle.nextElementSibling;
	toggle.setAttribute('aria-expanded', 'false');
	toggle.addEventListener('click', () => {
		toggle.setAttribute('aria-expanded', String(menu.classList.toggle('menu--active')));
	});
}

const questions = [...document.querySelectorAll('[data-faq-toggle]')];
for (const toggle of questions) {
	function toggleAnswer() {
		const open = toggle.getAttribute('aria-expanded') === 'false';
		for (const question of questions) {
			const active = question === toggle && open;
			question.setAttribute('aria-expanded', String(active));
			question.parentElement.classList.toggle('dropdown-item__active', active);
			question.querySelector('.toggle-icon').textContent = active ? '-' : '+';
			question.nextElementSibling.classList.toggle('show', active);
		}
	}
	toggle.addEventListener('click', toggleAnswer);
	toggle.addEventListener('keydown', event => {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		toggleAnswer();
	});
}

for (const control of document.querySelectorAll('[data-local-form], [data-google-auth], [data-password-reset]')) {
	control.addEventListener(control.matches('form') ? 'submit' : 'click', event => {
		event.preventDefault();
		let status = control.nextElementSibling;
		if (!status?.matches('[data-local-status]')) {
			status = document.createElement('p');
			status.setAttribute('role', 'status');
			status.setAttribute('data-local-status', '');
			control.after(status);
		}
		status.textContent = 'This service is unavailable in the local preview.';
	});
}
