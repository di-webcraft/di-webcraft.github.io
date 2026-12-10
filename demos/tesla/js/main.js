const menu = document.querySelector('[data-menu]');
const menuButton = document.querySelector('[data-open-menu]');

menuButton.addEventListener('click', () => menu.showModal());
menu.querySelector('[data-close-menu]').addEventListener('click', () => menu.close());
menu.addEventListener('click', event => {
	if (event.target === menu || event.target.closest('a')) menu.close();
});

const carousel = document.querySelector('[data-carousel]');
const slides = [...carousel.querySelectorAll('[data-slide]')];
const buttons = [...carousel.querySelectorAll('[data-slide-to]')];
let activeIndex = 0;
let touchStart = null;

function showSlide(index, focus = false) {
	activeIndex = (index + slides.length) % slides.length;
	slides.forEach((slide, position) => {
		slide.hidden = position !== activeIndex;
		buttons[position].setAttribute('aria-pressed', String(position === activeIndex));
	});
	if (focus) buttons[activeIndex].focus();
}

buttons.forEach((button, index) => {
	button.addEventListener('click', () => showSlide(index));
	button.addEventListener('keydown', event => {
		const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
		if (!offset) return;
		event.preventDefault();
		showSlide(index + offset, true);
	});
});

carousel.addEventListener('touchstart', event => {
	const touch = event.touches[0];
	touchStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
}, { passive: true });

carousel.addEventListener('touchend', event => {
	if (!touchStart) return;
	const touch = event.changedTouches[0];
	const distance = touch.clientX - touchStart.x;
	const vertical = touch.clientY - touchStart.y;
	touchStart = null;
	if (Math.abs(distance) >= 50 && Math.abs(distance) > Math.abs(vertical)) {
		showSlide(activeIndex + (distance < 0 ? 1 : -1));
	}
}, { passive: true });
carousel.addEventListener('touchcancel', () => { touchStart = null; });

