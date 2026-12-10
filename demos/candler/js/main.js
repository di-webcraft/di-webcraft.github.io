const menuToggle = document.querySelector('[data-menu-toggle]');
const menu = document.getElementById(menuToggle.getAttribute('aria-controls'));
menuToggle.addEventListener('click', () => {
	menuToggle.setAttribute('aria-expanded', String(menu.classList.toggle('menu--open')));
});
menu.addEventListener('click', event => {
	if (!event.target.closest('a[href^="#"]')) return;
	menu.classList.remove('menu--open');
	menuToggle.setAttribute('aria-expanded', 'false');
});

for (const [selector, options] of [
	['.feedback__slider', {}],
	['.certificates__slider', { slidesPerView: 1, spaceBetween: 20, rewind: true, breakpoints: { 540: { slidesPerView: 2 }, 1100: { slidesPerView: 3 } } }]
]) {
	const carousel = document.querySelector(selector);
	new Swiper(carousel, {
		loop: true,
		pagination: { el: carousel.querySelector('.swiper-pagination'), clickable: true },
		...options
	});
}

for (const toggle of document.querySelectorAll('[data-accordion-toggle]')) {
	const answer = document.getElementById(toggle.getAttribute('aria-controls'));
	toggle.addEventListener('click', () => {
		const open = toggle.getAttribute('aria-expanded') === 'false';
		toggle.setAttribute('aria-expanded', String(open));
		toggle.classList.toggle('accordeon__title--active', open);
		answer.setAttribute('aria-hidden', String(!open));
		answer.classList.toggle('accordeon__text--visible', open);
		answer.style.maxHeight = open ? answer.scrollHeight + 'px' : '';
	});
}

const subscription = document.querySelector('[data-subscription]');
subscription.addEventListener('submit', event => {
	event.preventDefault();
	let status = subscription.querySelector('[role=status]');
	if (!status) {
		status = document.createElement('p');
		status.setAttribute('role', 'status');
		subscription.append(status);
	}
	status.textContent = 'Підписка недоступна в локальній версії сайту.';
});
