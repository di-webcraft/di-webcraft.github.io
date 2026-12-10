$(function () {
	$('.popup__link').magnificPopup({
		disableOn: 700,
		type: 'iframe',
		mainClass: 'mfp-fade',
		removalDelay: 160,
		preloader: false,

		fixedContentPos: false
	});

	$('.gallery__slider').slick({
		prevArrow: '<button type="button" class="slick-btn slick-prev" aria-label="Предыдущие фотографии"><img src="img/arrow-left.svg" alt=""></button>',
		nextArrow: '<button type="button" class="slick-btn slick-next" aria-label="Следующие фотографии"><img src="img/arrow-right.svg" alt=""></button>'
	});

	$('.gallery__item-inner').magnificPopup({
		delegate: 'a',
		type: 'image',
		tLoading: 'Loading image #%curr%...',
		mainClass: 'mfp-img-mobile',
		gallery: {
			enabled: true,
			navigateByImgClick: true,
			preload: [0, 1] // Will preload 0 - before current, and 1 after the current image
		},
		image: {
			tError: '<a href="%url%">The image #%curr%</a> could not be loaded.',
			titleSrc: function (item) {
				return item.el.attr('title') || '';
			}
		}
	});

});
document.querySelector('.booking__form').addEventListener('submit', event => {
	event.preventDefault();
	const message = document.querySelector('.booking__status');
	message.textContent = 'Отправка заявок на сайте пока недоступна. Позвоните по указанному телефону.';
	message.hidden = false;
});

const menuButton = document.querySelector('.menu__btn');
const menu = document.querySelector('.menu__list');
function setMenu(open) {
	menu.classList.toggle('menu__list--active', open);
	menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', event => {
	if(event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', event => {
	if(!menu.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
	if(event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
		setMenu(false);
		menuButton.focus();
	}
});
matchMedia('(max-width: 680px)').addEventListener('change', () => setMenu(false));
