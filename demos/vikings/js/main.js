$(function () {
	const menuButton = document.querySelector('.menu__btn');
	const menu = document.getElementById(menuButton.getAttribute('aria-controls'));
	const compactMenu = matchMedia('(max-width: 780.98px)');

	function setMenu(open) {
		menu.classList.toggle('menu__list--active', open);
		menuButton.setAttribute('aria-expanded', String(open));
	}

	menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
	document.addEventListener('click', event => {
		if (!menu.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
	});
	menu.addEventListener('click', event => {
		if (compactMenu.matches && event.target.closest('a')) setMenu(false);
	});
	document.addEventListener('keydown', event => {
		if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
			setMenu(false);
			menuButton.focus();
		}
	});
	compactMenu.addEventListener('change', () => setMenu(false));

	$('[data-fancybox]').fancybox({
		youtube: {
			controls: 0,
			showinfo: 0
		}
	})

	$('.heroes__slider-img').slick({
		slidesToShow: 1,
		slidesToScroll: 1,
		asNavFor: '.heroes__slider-text',
		prevArrow: '<button type="button" class="slick-btn slick-prev" aria-label="Предыдущий герой"><img src="img/arrow-left.svg" alt=""></button>',
		nextArrow: '<button type="button" class="slick-btn slick-next" aria-label="Следующий герой"><img src="img/arrow-right.svg" alt=""></button>'
	});
	$('.heroes__slider-text').slick({
		slidesToShow: 1,
		slidesToScroll: 1,
		fade: true,
		asNavFor: '.heroes__slider-img',
		arrows: false
	});
});