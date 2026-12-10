const carousel = document.querySelector('[data-car-carousel]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

window.jQuery(carousel).slick({
	arrows: false,
	dots: true,
	slidesToShow: 3,
	responsive: [
		{ breakpoint: 861, settings: { slidesToShow: 2 } },
		{ breakpoint: 561, settings: { slidesToShow: 1 } },
	],
	speed: reducedMotion ? 0 : 300,
	customPaging: (_, index) => `<button type="button" aria-label="Слайд ${index + 1}"><svg viewBox="0 0 50 3" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h50v3H0z" fill="currentColor"/></svg>${index + 1}</button>`,
});

const form = document.querySelector('[data-contact-form]');

form.addEventListener('submit', event => {
	event.preventDefault();
	const status = form.querySelector('[role="status"]');
	status.hidden = false;
	status.textContent = 'Отправка заявки пока недоступна. Свяжитесь с нами по телефону.';
});
