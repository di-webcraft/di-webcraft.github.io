const menuButton = document.querySelector('.menu__btn');
const menu = document.querySelector('#header-menu');
const compactMenu = matchMedia('(max-width: 1100px)');

function setMenu(open) {
	menuButton.setAttribute('aria-expanded', String(open));
	menu.classList.toggle('menu--active', open);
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
compactMenu.addEventListener('change', () => setMenu(false));

$(function () {
	var mixer = mixitup('.top-destinations__block-images');
});

$(function () {
	$('.services').slick({
		dots: false,
		infinite: false,
		speed: 300,
		slidesToShow: 3,
		slidesToScroll: 3,
		responsive: [
			{
				breakpoint: 1200,
				settings: {
					slidesToShow: 2,
					slidesToScroll: 2,
				}
			},
			{
				breakpoint: 870,
				settings: {
					slidesToShow: 1,
					slidesToScroll: 1,
					prevArrow: false,
					nextArrow: false,
					dots: true,
				}
			},
		]
	});
});

$(function () {
	$('.popular-destinations__items').slick({
		prevArrow: '<button class="prev" type="button">Previous</button>',
		nextArrow: '<button class="next" type="button">Next</button>',
		dots: false,
		infinite: false,
		speed: 300,
		slidesToShow: 4,
		slidesToScroll: 4,
		responsive: [
			{
				breakpoint: 1350,
				settings: {
					slidesToShow: 3,
					slidesToScroll: 3,
					// dots: true
				}
			},
			{
				breakpoint: 1030,
				settings: {
					slidesToShow: 2,
					slidesToScroll: 2
				}
			},
			{
				breakpoint: 710,
				settings: {
					slidesToShow: 1,
					slidesToScroll: 1,
					prevArrow: false,
					nextArrow: false,
					dots: true,
				}
			}
		]
	});
});

$(function () {
	$(".star").rateYo({
		starWidth: "24px",
		normalFill: "#abadae",
		ratedFill: "#ffc107",
		readOnly: true,
		starSvg: '<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M18.469 22.5a.75.75 0 01-.44-.14L12 17.989l-6.029 4.37a.75.75 0 01-1.15-.847l2.35-6.964-6.093-4.179A.75.75 0 011.5 9h7.518l2.269-6.982a.75.75 0 011.426 0l2.27 6.985H22.5a.75.75 0 01.424 1.368l-6.096 4.177 2.35 6.962a.752.752 0 01-.71.99z"/></svg>'
	});
});