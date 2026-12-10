export function initContact() {
	const button = document.querySelector('[data-copy-email]');
	button?.addEventListener('click', async () => {
		const status = document.querySelector('[data-copy-status]');
		try {
			await navigator.clipboard.writeText(button.dataset.copyEmail);
			button.querySelector('[data-copy-label]').textContent = 'Email copied';
			status.textContent = 'Email address copied to clipboard.';
			setTimeout(() => { button.querySelector('[data-copy-label]').textContent = 'Copy email'; }, 2500);
		} catch { status.textContent = 'Could not copy automatically. Select the email address above and copy it manually.'; }
	});
}
