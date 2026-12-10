Fancybox.bind('[data-fancybox="gallery"]', {
	Carousel: { infinite: true }
});

$(function () {
	$('.tail__slider, .trip__slider').slick({
		fade: true,
		prevArrow: '<button type="button" class="slick-prev" aria-label="Предыдущий кадр"><img src="img/arrow-left.svg" alt=""></button>',
		nextArrow: '<button type="button" class="slick-next" aria-label="Следующий кадр"><img src="img/arrow-right.svg" alt=""></button>'
	});
});

document.querySelector('.form__form').addEventListener('submit', event => {
	event.preventDefault();
	const status = event.currentTarget.querySelector('.form__status');
	status.textContent = 'Отправка заявки недоступна. Свяжитесь с нами по телефону.';
	status.hidden = false;
});

document.querySelectorAll('.footer__social-link[href="#"]').forEach(link => {
	link.setAttribute('aria-disabled', 'true');
	link.addEventListener('click', event => event.preventDefault());
});


const menuButton = document.querySelector('.menu__btn');
const menuList = document.querySelector('#header-menu');
function setMenuOpen(open) {
	menuButton.setAttribute('aria-expanded', String(open));
	menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
	menuList.classList.toggle('menu__list--open', open);
}
menuButton.addEventListener('click', () => setMenuOpen(menuButton.getAttribute('aria-expanded') === 'false'));
document.addEventListener('click', event => {
	if (!event.target.closest('.menu') || event.target.closest('.menu__link')) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
	if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
		setMenuOpen(false);
		menuButton.focus();
	}
});
matchMedia('(max-width: 640px)').addEventListener('change', () => setMenuOpen(false));

