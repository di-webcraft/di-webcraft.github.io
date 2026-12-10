$(function () {
	$('.design-slider').slick({
		dots: false,
		slidesToShow: 3,
		variableWidth: true,
		prevArrow: '<button type="button" class="arrow arrow-left" aria-label="Предыдущий слайд"><img src="img/arrow-left.svg" alt=""></button>',
		nextArrow: '<button type="button" class="arrow arrow-right" aria-label="Следующий слайд"><img src="img/arrow-right.svg" alt=""></button>',
		responsive: [
			{
				breackpoint: 361,
				settings: {
					variableWidth: false,
					slidesToShow: 1
				}
			}
		]
	});
});