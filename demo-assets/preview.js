window.addEventListener('submit', event => {
	event.preventDefault();
	event.stopImmediatePropagation();
	const notice = document.getElementById('portfolio-demo-notice');
	if (notice) {
		notice.open = true;
		notice.querySelector('[role="status"]').textContent = 'This portfolio demo does not send form data.';
	}
}, true);