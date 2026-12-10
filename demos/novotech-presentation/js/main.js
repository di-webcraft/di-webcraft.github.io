const button = document.querySelector('.menu__btn');
const nav = document.querySelector('.menu');
const list = document.querySelector('#site-menu');

function setMenu(open) {
	button.setAttribute('aria-expanded', String(open));
	list.hidden = !open;
	list.classList.toggle('menu__list--active', open);
}

nav.addEventListener('pointerenter', event => {
	if (event.pointerType === 'mouse') setMenu(true);
});
nav.addEventListener('pointerleave', event => {
	if (event.pointerType === 'mouse' && !list.contains(document.activeElement)) setMenu(false);
});
button.addEventListener('click', event => {
	setMenu(event.detail && event.pointerType === 'mouse' ? true : list.hidden);
});
document.addEventListener('click', event => {
	if (!nav.contains(event.target)) setMenu(false);
});
nav.addEventListener('keydown', event => {
	if (event.key !== 'Escape' || list.hidden) return;
	setMenu(false);
	button.focus();
});

const form = document.querySelector('[data-contact-form]');
form?.addEventListener('submit', event => {
	event.preventDefault();
	const status = form.querySelector('[role="status"]');
	status.textContent = 'Message delivery is unavailable in this preview.';
	status.hidden = false;
});
