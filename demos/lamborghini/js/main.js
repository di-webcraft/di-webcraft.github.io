'use strict'

const navigation = document.querySelector('[data-navigation]')
const toggle = navigation.querySelector('[data-toggle]')
const compact = window.matchMedia('(max-width: 1100px)')

function setMenu(open) {
	toggle.setAttribute('aria-expanded', String(open))
	toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню')
	navigation.classList.toggle('navigation--open', open)
}

toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', event => {
	if (!navigation.contains(event.target) || event.target.closest('a')) setMenu(false)
})
document.addEventListener('focusin', event => {
	if (!navigation.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
	if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
		setMenu(false)
		toggle.focus()
	}
})
compact.addEventListener('change', () => setMenu(false))

const news = document.querySelector('[data-news]')
new Swiper(news, {
	loop: true,
	slidesPerView: 1,
	breakpoints: {
		720: { slidesPerView: 2 }
	},
	spaceBetween: 20,
	speed: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300,
	navigation: {
		nextEl: news.querySelector('[data-next]'),
		prevEl: news.querySelector('[data-prev]')
	},
	a11y: {
		nextSlideMessage: 'Следующая новость',
		prevSlideMessage: 'Предыдущая новость'
	}
})
