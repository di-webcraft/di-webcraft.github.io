$(function () {
	$('.header-slider').slick({
		dots: true,
		prevArrow: '<button type="button" class="slick-btn slick-prev" aria-label="Предыдущий текст"><img src="img/arrow-prev.svg" alt=""></button>',
		nextArrow: '<button type="button" class="slick-btn slick-next" aria-label="Следующий текст"><img src="img/arrow-next.svg" alt=""></button>',
		vertical: true,
	});

	$('.product__name').slick({
		slidesToShow: 4,
		slidesToScroll: 1,
		focusOnSelect: true,
		asNavFor: '.product__content',
		vertical: true,
		prevArrow: '<button type="button" class="slick-product-prev" aria-label="Предыдущий продукт"><img src="img/arrow-product-prev.svg" alt=""></button>',
		nextArrow: '<button type="button" class="slick-product-next" aria-label="Следующий продукт"><img src="img/arrow-product-next.svg" alt=""></button>',
		centerMode: true,
		focusOnSelect: true,
		responsive: [
			{
				breakpoint: 1001,
				settings: {
					vertical: false,
					slidesToShow: 3,
					arrows: false,
					dots: true
				},
			},
			{
				breakpoint: 601,
				settings: {
					vertical: false,
					slidesToShow: 1,
					arrows: false,
					dots: true
				},
			}],
	});
	$('.product__content').slick({
		slidesToShow: 1,
		slidesToScroll: 1,
		asNavFor: '.product__name',
		fade: true,
		arrows: false,
	});

});
const menuButton = document.querySelector('.header .menu__btn');
const menu = document.querySelector('.header .menu__list');
function setMenu(open) {
	menu.classList.toggle('menu__list--active', open);
	menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', event => {
	if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', event => {
	if (!menu.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
	if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
		setMenu(false);
		menuButton.focus();
	}
});
matchMedia('(max-width: 1050px)').addEventListener('change', () => setMenu(false));
