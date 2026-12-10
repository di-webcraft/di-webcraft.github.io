/* global jQuery */
jQuery(function ($) {
	const tabs = $('.green-tariff__tabs-item');
	tabs.on('click', function (event) {
		event.preventDefault();
		if (this.getAttribute('aria-selected') === 'true') return;

		tabs.removeClass('green-tariff__tabs-item--active').attr('aria-selected', 'false');
		$(this).addClass('green-tariff__tabs-item--active').attr('aria-selected', 'true');
		$('.green-tariff__tabs-content-item').removeClass('green-tariff__tabs-content-item--active green-tariff__tabs-content-item--entering');
		const panel = $($(this).attr('href'));
		panel.addClass('green-tariff__tabs-content-item--active green-tariff__tabs-content-item--entering');
		panel.find('.green-tariff__slider').slick('setPosition');
	});
	$('.green-tariff__slider, .clients-slider').slick({
		prevArrow: '<button class="slider-arrow-prev" type="button" aria-label="Предыдущий слайд"><svg width="40.502" height="6.66113" viewBox="0 0 40.502 6.66113" aria-hidden="true"><path d="M1.7 3.83L3.68 5.8C3.88 6 3.88 6.31 3.68 6.51C3.48 6.71 3.17 6.71 2.97 6.51L0.14 3.68C-0.05 3.48 -0.05 3.17 0.14 2.97L2.97 0.14C3.17 -0.05 3.48 -0.05 3.68 0.14C3.88 0.34 3.88 0.65 3.68 0.85L1.7 2.83L40.5 2.83L40.5 3.83Z" fill="#303030"/></svg></button>',
		nextArrow: '<button class="slider-arrow-next" type="button" aria-label="Следующий слайд"><svg width="40.502" height="6.66113" viewBox="0 0 40.502 6.66113" aria-hidden="true"><path d="M38.79 2.83L36.81 0.85C36.62 0.65 36.62 0.34 36.81 0.14C37.01 -0.05 37.32 -0.05 37.52 0.14L40.35 2.97C40.55 3.17 40.55 3.48 40.35 3.68L37.52 6.51C37.32 6.71 37.01 6.71 36.81 6.51C36.62 6.31 36.62 6 36.81 5.8L38.79 3.83L0 3.83L0 2.83Z" fill="#303030"/></svg></button>',
		fade: false,
		speed: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500
	});
	const form = document.querySelector('.footer__form');
	const status = document.createElement('p');
	status.className = 'form-status';
	status.setAttribute('role', 'status');
	form.append(status);
	form.addEventListener('submit', event => {
		event.preventDefault();
		status.textContent = 'Отправка заявки не подключена. Свяжитесь с нами по указанному телефону.';
	});
});
