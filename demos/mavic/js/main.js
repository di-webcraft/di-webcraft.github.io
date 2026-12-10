const gallery = document.querySelector('[data-gallery]');
if (gallery) {
	const track = gallery.querySelector('[data-gallery-track]');
	const photos = [...track.children];
	const previous = gallery.querySelector('[data-step="-1"]');
	const next = gallery.querySelector('[data-step="1"]');
	const status = gallery.querySelector('[data-gallery-status]');
	let current = 0;

	function showPhoto(index) {
		current = Math.min(Math.max(index, 0), photos.length - 1);
		track.style.transform = `translateX(${-100 * current}%)`;
		photos.forEach((photo, position) => photo.setAttribute('aria-hidden', String(position !== current)));
		previous.setAttribute('aria-disabled', String(current === 0));
		next.setAttribute('aria-disabled', String(current === photos.length - 1));
		status.textContent = `Фото ${current + 1} из ${photos.length}`;
	}

	showPhoto(current);
	gallery.addEventListener('click', event => {
		const button = event.target.closest('[data-step]');
		if (button && button.getAttribute('aria-disabled') !== 'true') showPhoto(current + Number(button.dataset.step));
	});
}

const header = document.querySelector('.header');
const menu = header.querySelector('.menu');
const menuToggle = menu.querySelector('.menu__toggle');
const menuLinks = [...header.querySelectorAll('.menu__link')];
const sections = [...document.querySelectorAll('main .screen[id]')];
const compactMenu = window.matchMedia('(max-width: 1200px)');

function setMenu(open) {
	menuToggle.setAttribute('aria-expanded', String(open));
	menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}

function isMenuOpen() {
	return menuToggle.getAttribute('aria-expanded') === 'true';
}

menuToggle.addEventListener('click', () => setMenu(!isMenuOpen()));
menu.addEventListener('click', event => {
	if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', event => {
	if (isMenuOpen() && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
	if (event.key !== 'Escape' || !isMenuOpen()) return;
	setMenu(false);
	menuToggle.focus();
});
compactMenu.addEventListener('change', () => setMenu(false));

function currentSectionIndex() {
	const index = sections.findIndex(section => section.getBoundingClientRect().bottom > window.innerHeight / 2);
	return index === -1 ? sections.length - 1 : index;
}

function updateHeader() {
	const currentSection = sections[currentSectionIndex()];
	header.classList.toggle('header--over-section', Boolean(currentSection && currentSection.id !== 'top'));
	for (const link of menuLinks) {
		if (link.hash === '#' + currentSection?.id) link.setAttribute('aria-current', 'location');
		else link.removeAttribute('aria-current');
	}
}
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', updateHeader);
window.addEventListener('hashchange', updateHeader);
updateHeader();

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let wheelLockedUntil = 0;

function canScrollWithin(target, direction) {
	for (let element = target; element && element !== document.body; element = element.parentElement) {
		if (!/^(auto|scroll)$/.test(getComputedStyle(element).overflowY)) continue;
		const remaining = element.scrollHeight - element.clientHeight - element.scrollTop;
		if (direction > 0 ? remaining > 1 : element.scrollTop > 1) return true;
	}
	return false;
}

window.addEventListener('wheel', event => {
	if (compactMenu.matches || event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey || !event.deltaY || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
	const direction = Math.sign(event.deltaY);
	if (canScrollWithin(event.target, direction)) return;

	const now = performance.now();
	if (now < wheelLockedUntil) {
		wheelLockedUntil = Math.max(wheelLockedUntil, now + 160);
		event.preventDefault();
		return;
	}

	const index = currentSectionIndex();
	const next = sections[index + direction];
	if (!next) return;
	const bounds = sections[index].getBoundingClientRect();
	if (bounds.height > window.innerHeight + 2 && (direction > 0 ? bounds.bottom > window.innerHeight + 2 : bounds.top < -2)) return;

	event.preventDefault();
	wheelLockedUntil = now + (reducedMotion.matches ? 160 : 520);
	next.scrollIntoView({block: 'start', behavior: reducedMotion.matches ? 'instant' : 'smooth'});
}, {passive: false});

const faq = document.querySelector('[data-faq]');
faq?.addEventListener('click', event => {
	const question = event.target.closest('summary');
	if (question?.parentElement.open) event.preventDefault();
});

const form = document.querySelector('[data-feedback]');
form?.addEventListener('submit', event => {
	event.preventDefault();
	const status = form.querySelector('[role="status"]');
	status.hidden = false;
	status.textContent = 'Отправка формы недоступна. Свяжитесь с нами по телефону или электронной почте.';
});
