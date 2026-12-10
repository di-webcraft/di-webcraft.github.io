const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

window.jQuery('[data-fleet-carousel]').slick({
	arrows: false,
	dots: true,
	autoplay: !reducedMotion,
	fade: true,
	speed: reducedMotion ? 0 : 500,
});

window.jQuery('[data-reviews-carousel]').slick({
	arrows: false,
	dots: true,
	slidesToShow: 4,
	speed: reducedMotion ? 0 : 500,
	responsive: [
		{ breakpoint: 1141, settings: { slidesToShow: 3 } },
		{ breakpoint: 846, settings: { slidesToShow: 2 } },
		{ breakpoint: 586, settings: { slidesToShow: 1 } },
	],
});

window.Fancybox.bind('[data-fancybox]', { loop: true });

const toggle = document.querySelector('[data-menu-toggle]');
const menu = document.getElementById(toggle.getAttribute('aria-controls'));
const compactMenu = window.matchMedia('(max-width: 860px)');

function setMenuOpen(open) {
	toggle.setAttribute('aria-expanded', String(open));
	menu.classList.toggle('menu__list--active', open);
}

toggle.addEventListener('click', () => setMenuOpen(toggle.getAttribute('aria-expanded') === 'false'));
menu.addEventListener('click', event => {
	if (event.target.closest('a')) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
	if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
		setMenuOpen(false);
		toggle.focus();
	}
});
document.addEventListener('click', event => {
	if (!menu.contains(event.target) && !toggle.contains(event.target)) setMenuOpen(false);
});
compactMenu.addEventListener('change', () => setMenuOpen(false));

const form = document.querySelector('[data-feedback]');
form.addEventListener('submit', event => {
	event.preventDefault();
	const status = form.querySelector('[role="status"]');
	status.hidden = false;
	status.textContent = 'Отправка заявки пока недоступна. Позвоните нам по телефону.';
});
