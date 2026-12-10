$(function () {
	$('.slider__box').slick({
		prevArrow: '<button type="button" class="slider__arrow slider__arrow-left" aria-label="Предыдущее фото"><img src="img/slider-arrow-left.svg" alt=""></button>',
		nextArrow: '<button type="button" class="slider__arrow slider__arrow-right" aria-label="Следующее фото"><img src="img/slider-arrow-right.svg" alt=""></button>'
	});
});
document.querySelector('.contacts__form').addEventListener('submit', event => {
	event.preventDefault();
	document.querySelector('.contacts__form-status').hidden = false;
});

const menuButton = document.querySelector('.menu__btn');
const menuList = document.querySelector('#header-menu');
const mobileMenu = matchMedia('(max-width: 1100px)');
function closeMenu() {
	menuList.classList.remove('menu__list--active');
	menuButton.setAttribute('aria-expanded', 'false');
	menuButton.setAttribute('aria-label', 'Открыть меню');
}
menuButton.addEventListener('click', () => {
	const open = menuButton.getAttribute('aria-expanded') !== 'true';
	menuList.classList.toggle('menu__list--active', open);
	menuButton.setAttribute('aria-expanded', String(open));
	menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
});
menuList.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('click', event => {
	if (!event.target.closest('.header .menu')) closeMenu();
});
document.addEventListener('keydown', event => {
	if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
		closeMenu();
		menuButton.focus();
	}
});
mobileMenu.addEventListener('change', closeMenu);

const headerText = document.querySelector('.header__text');
function alignHeaderText() {
	const [first, second] = headerText.children;
	const wrapped = Math.abs(first.getBoundingClientRect().top - second.getBoundingClientRect().top) > 1;
	headerText.classList.toggle('header__text--wrapped', wrapped);
}
new ResizeObserver(alignHeaderText).observe(headerText);
document.fonts.ready.then(alignHeaderText);
