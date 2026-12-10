$(function () {
	const filterButton = document.querySelector('.shop__filter-btn');
	if (filterButton) {
		const filters = document.getElementById('shop-filters');
		const query = window.matchMedia('(max-width: 1100px)');

		filterButton.addEventListener('click', () => {
			const open = filters.classList.toggle('shop__filters--open');
			filterButton.setAttribute('aria-expanded', String(open));
		});
		query.addEventListener('change', () => {
			filters.classList.remove('shop__filters--open');
			filterButton.setAttribute('aria-expanded', 'false');
		});
	}

	const menuButton = document.querySelector('.menu__btn');
	const menu = document.getElementById('main-menu');
	function setMenu(open) {
		menu.classList.toggle('menu__list--active', open);
		menuButton.setAttribute('aria-expanded', String(open));
	}
	menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
	document.addEventListener('keydown', event => {
		if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
			setMenu(false);
			menuButton.focus();
		}
	});
	window.matchMedia('(max-width: 880px)').addEventListener('change', () => setMenu(false));

	const blogSlider = $('.blog-page__slider');
	blogSlider.children().wrap('<div><div></div></div>');
	blogSlider.slick({
		rows: 0,
		prevArrow: '<button type="button" class="slick-prev"><svg width="20" height="20" viewBox="-9.5 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M5.6 23.28c-.2 0-.44-.08-.6-.24-.32-.32-.32-.84 0-1.2L10.84 16 5 10.16c-.32-.32-.32-.84 0-1.2.32-.32.84-.32 1.2 0l6.44 6.44c.16.16.24.36.24.6s-.08.44-.24.6L6.2 23.04c-.16.16-.4.24-.6.24zm-4.76 0c-.2 0-.44-.08-.6-.24-.32-.32-.32-.84 0-1.2L6.08 16 .24 10.16c-.32-.32-.32-.84 0-1.2.32-.32.84-.32 1.2 0l6.44 6.44c.16.16.24.36.24.6s-.08.44-.24.6l-6.44 6.44c-.16.16-.4.24-.6.24z"/></svg></button>',
		nextArrow: '<button type="button" class="slick-next"><svg width="20" height="20" viewBox="-9.5 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M5.6 23.28c-.2 0-.44-.08-.6-.24-.32-.32-.32-.84 0-1.2L10.84 16 5 10.16c-.32-.32-.32-.84 0-1.2.32-.32.84-.32 1.2 0l6.44 6.44c.16.16.24.36.24.6s-.08.44-.24.6L6.2 23.04c-.16.16-.4.24-.6.24zm-4.76 0c-.2 0-.44-.08-.6-.24-.32-.32-.32-.84 0-1.2L6.08 16 .24 10.16c-.32-.32-.32-.84 0-1.2.32-.32.84-.32 1.2 0l6.44 6.44c.16.16.24.36.24.6s-.08.44-.24.6l-6.44 6.44c-.16.16-.4.24-.6.24z"/></svg></button>',
		infinite: false,
	});

	$('.product-tabs__top-item').on('click', function (e) {
		e.preventDefault();
		$('.product-tabs__top-item').removeClass('product-tabs__top-item--active');
		$(this).addClass('product-tabs__top-item--active');
		$('.product-tabs__content-item').removeClass('product-tabs__content-item--active');
		$($(this).attr('href')).addClass('product-tabs__content-item--active');
	});

	$('.product-slide__thumb').slick({
		asNavFor: '.product-slide__big',
		focusOnSelect: true,
		slidesToShow: 4,
		slidesToScroll: 1,
		vertical: true,
		draggable: false,
	});

	$('.product-slide__big').slick({
		asNavFor: '.product-slide__thumb',
		draggable: false,
		arrows: false,
		fade: true,
		responsive: [
			{
				breakpoint: 1100,
				settings: {
					draggable: true,
				}
			},
		]
	});

	$('.shop-content__filter-btn').on('click', function () {
		$('.shop-content__filter-btn').removeClass('shop-content__filter-btn--active');
		$(this).addClass('shop-content__filter-btn--active');
	});

	$('.button-list').on('click', function () {
		$('.product-item').addClass('product-item--list');
		$('.shop-content__inner').addClass('shop-content__nogrid');
	});

	$('.button-grid').on('click', function () {
		$('.product-item').removeClass('product-item--list');
		$('.shop-content__inner').removeClass('shop-content__nogrid');
	});

	$('.select-style, .product-one__item-num').styler();

	$('.filter-price__input').ionRangeSlider({
		type: "double",
		prefix: "$",
		onStart: function (data) {
			$('.filter-price__from').text(data.from);
			$('.filter-price__to').text(data.to);
		},
		onChange: function (data) {
			$('.filter-price__from').text(data.from);
			$('.filter-price__to').text(data.to);
		},
	});

	$('.top-slider__inner').slick({
		dots: true,
		arrows: false,
		fade: true,


	});

	$(".star").rateYo({
		starWidth: "17px",
		normalFill: "#ccccce",
		ratedFill: "#ffc35b",
		readOnly: true,
		starSvg: '<svg version="1.0" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox = "0 0 64 64" ><path d="M62.799 23.737a3.941 3.941 0 00-3.139-2.642l-16.969-2.593-7.622-16.237a3.938 3.938 0 00-7.13 0l-7.623 16.238-16.969 2.593a3.937 3.937 0 00-2.222 6.642l12.392 12.707-2.935 17.977a3.94 3.94 0 005.797 4.082l15.126-8.365 15.126 8.365a3.94 3.94 0 005.796-4.082l-2.935-17.977 12.393-12.707a3.942 3.942 0 00.914-4.001z" /></svg>',
	});

	const clock = document.querySelector('.promo__clock');
	if (clock) {
		function updateClock() {
			const now = new Date();
			const midnight = new Date(now);
			midnight.setHours(24, 0, 0, 0);
			let remaining = Math.floor((midnight - now) / 1000);
			for (const [part, seconds] of [['days', 86400], ['hours', 3600], ['minutes', 60], ['seconds', 1]]) {
				const value = Math.floor(remaining / seconds);
				clock.querySelector('.promo__' + part).textContent = part === 'days' ? value : String(value).padStart(2, '0');
				remaining %= seconds;
			}
		}

		updateClock();
		setInterval(updateClock, 1000);
	}

	Fancybox.bind('[data-fancybox]');
	$('form').on('submit', function (event) {
		event.preventDefault();
		if (!this.matches('.modal__form, .contact__form, .comments-form, .footer-top__form')) return;
		let status = this.querySelector('[role="status"]');
		if (!status) {
			status = document.createElement('p');
			status.setAttribute('role', 'status');
			this.append(status);
		}
		status.textContent = 'Submission is unavailable in this local preview.';
	});
});
