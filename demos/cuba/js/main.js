$(function () {
	$('.photo__slider').slick({
		prevArrow: '<button type="button" class="slick-prev" aria-label="Предыдущее фото"><img src="img/arrow-left.svg" alt=""></button>',
		nextArrow: '<button type="button" class="slick-next" aria-label="Следующее фото"><img src="img/arrow-right.svg" alt=""></button>'
	});
});
document.addEventListener('click', event => {
	if (event.target.closest('[data-unavailable]')) event.preventDefault();
	const hotspot = event.target.closest('[data-hotspot]');
	if (hotspot) hotspot.classList.toggle('cadillac__dot--open');
	else document.querySelectorAll('[data-hotspot]').forEach(el => el.classList.remove('cadillac__dot--open'));
});
document.addEventListener('keydown', event => {
	if (event.key === 'Escape') document.querySelectorAll('[data-hotspot]').forEach(el => el.classList.remove('cadillac__dot--open'));
});


const menuToggle = document.querySelector('.menu__btn');
const menuLinks = document.querySelector('#cuba-menu');
function setMenuOpen(open) {
	menuToggle.setAttribute('aria-expanded', String(open));
	menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
	menuLinks.classList.toggle('menu__list--open', open);
}
menuToggle.addEventListener('click', () => setMenuOpen(menuToggle.getAttribute('aria-expanded') === 'false'));
document.addEventListener('click', event => {
	if (!event.target.closest('.menu') || event.target.closest('.menu a:not([aria-disabled])')) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
	if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
		setMenuOpen(false);
		menuToggle.focus();
	}
});
matchMedia('(max-width: 740px)').addEventListener('change', () => setMenuOpen(false));

