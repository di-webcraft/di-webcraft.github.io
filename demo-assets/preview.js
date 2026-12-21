const messages = {
	en: ['Website demo', 'This is a demo version of the website. Form submission is disabled.', 'Close'],
	de: ['Website-Demo', 'Dies ist eine Demoversion der Website. Das Absenden von Formularen ist deaktiviert.', 'Schließen'],
	ru: ['Демо-версия сайта', 'Это демо-версия сайта. Отправка форм отключена.', 'Закрыть'],
	uk: ['Демоверсія сайту', 'Це демоверсія сайту. Надсилання форм вимкнено.', 'Закрити'],
	pl: ['Wersja demonstracyjna', 'To wersja demonstracyjna strony. Wysyłanie formularzy jest wyłączone.', 'Zamknij'],
};

let dialog;

function showSubmissionNotice() {
	if (!dialog) {
		const language = document.documentElement.lang.toLowerCase().split(/[-_]/)[0];
		const [title, message, closeLabel] = messages[language] || messages.en;
		dialog = document.createElement('dialog');
		dialog.id = 'portfolio-demo-dialog';
		dialog.setAttribute('aria-labelledby', 'portfolio-demo-dialog-title');
		dialog.setAttribute('aria-describedby', 'portfolio-demo-dialog-message');

		const heading = document.createElement('h2');
		heading.id = 'portfolio-demo-dialog-title';
		heading.textContent = title;
		const description = document.createElement('p');
		description.id = 'portfolio-demo-dialog-message';
		description.textContent = message;
		const close = document.createElement('button');
		close.type = 'button';
		close.textContent = closeLabel;
		close.autofocus = true;
		close.addEventListener('click', () => dialog.close());

		dialog.append(heading, description, close);
		document.body.append(dialog);
	}
	if (!dialog.open) dialog.showModal();
}

window.addEventListener('submit', event => {
	event.preventDefault();
	if (event.target.matches('form[data-demo-local-search]')) return;
	event.stopImmediatePropagation();
	showSubmissionNotice();
}, true);
