$(function () {
	$('.header__slider').slick({
		prevArrow: '<button type="button" class="slick-prev" aria-label="Предыдущий кадр"><img src="img/arrow-prev.svg" alt=""></button>',
		nextArrow: '<button type="button" class="slick-next" aria-label="Следующий кадр"><img src="img/arrow-next.svg" alt=""></button>'
	});
});

document.querySelectorAll('a[href="#"]').forEach(link => {
	link.setAttribute('aria-disabled', 'true');
	link.addEventListener('click', event => event.preventDefault());
});

for (const [selector, message] of [
	['.header__search-form', 'Поиск пока недоступен.'],
	['#contact-form', 'Отправка сообщения пока недоступна.']
]) {
	document.querySelector(selector).addEventListener('submit', event => {
		event.preventDefault();
		const status = event.currentTarget.querySelector('.form-status');
		status.textContent = message;
		status.hidden = false;
	});
}



const menuToggle = document.querySelector('.menu__btn');
const menuList = document.querySelector('#site-menu');
function setMenuOpen(open) {
	menuToggle.setAttribute('aria-expanded', String(open));
	menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
	menuList.classList.toggle('menu__list--open', open);
}
menuToggle.addEventListener('click', () => setMenuOpen(menuToggle.getAttribute('aria-expanded') === 'false'));
document.addEventListener('click', event => {
	if (!event.target.closest('.menu') || event.target.closest('.menu__list-link')) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
	if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
		setMenuOpen(false);
		menuToggle.focus();
	}
});
matchMedia('(max-width: 700px)').addEventListener('change', () => setMenuOpen(false));

