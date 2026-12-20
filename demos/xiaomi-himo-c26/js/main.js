function setupGallery(root) {
	const slides = root.querySelectorAll('[data-slide]')
	const dots = root.querySelectorAll('[data-dot]')
	const motion = matchMedia('(prefers-reduced-motion: reduce)')
	let current = 0
	let timer
	let start

	function schedule() {
		clearTimeout(timer)
		if (!motion.matches && !document.hidden && !root.matches(':hover, :focus-within')) {
			timer = setTimeout(() => show(current + 1), 10000)
		}
	}

	function show(index) {
		current = (index + slides.length) % slides.length
		slides.forEach((slide, i) => {
			slide.setAttribute('aria-hidden', i !== current)
			dots[i].setAttribute('aria-pressed', i === current)
		})
		schedule()
	}

	dots.forEach((dot, i) => dot.addEventListener('click', () => show(i)))
	root.addEventListener('pointerdown', event => {
		if (event.target.closest('[data-dot]')) return
		start = event.clientX
		root.setPointerCapture(event.pointerId)
	})
	root.addEventListener('pointerup', event => {
		const delta = event.clientX - start
		if (Math.abs(delta) > 45) show(current - Math.sign(delta))
		start = undefined
	})
	root.addEventListener('pointercancel', () => { start = undefined })
	for (const name of ['mouseenter', 'mouseleave', 'focusin', 'focusout']) {
		root.addEventListener(name, () => queueMicrotask(schedule))
	}
	motion.addEventListener('change', schedule)
	document.addEventListener('visibilitychange', schedule)
	schedule()
}

document.querySelectorAll('[data-gallery]').forEach(setupGallery)
document.querySelector('[data-order]').addEventListener('submit', event => {
	event.preventDefault()
	event.currentTarget.querySelector('[data-status]').textContent =
		'Заявка не отправлена. Для заказа позвоните по номеру +38 050 677 77 77.'
})

const toggle = document.querySelector('[data-menu]')
const header = toggle.closest('header')
function setMenu(open) {
	toggle.setAttribute('aria-expanded', open)
	toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню')
}

toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', event => {
	if (!header.contains(event.target) || event.target.closest('a')) setMenu(false)
})
document.addEventListener('keydown', event => {
	if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
		setMenu(false)
		toggle.focus()
	}
})
header.addEventListener('focusout', event => {
	if (!header.contains(event.relatedTarget)) setMenu(false)
})
matchMedia('(max-width: 680px)').addEventListener('change', () => setMenu(false))
