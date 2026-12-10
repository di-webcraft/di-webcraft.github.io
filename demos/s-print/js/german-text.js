// Load the German TeX dictionary only when German content is actually present.
(() => {
	let dictionary;
	const load = source => new Promise((resolve, reject) => {
		const script = document.createElement('script');
		script.src = source;
		script.onload = resolve;
		script.onerror = () => reject(new Error('Cannot load German hyphenation dictionary'));
		document.head.append(script);
	});
	const prepare = async (root = document.body) => {
		if (!root || !(root.matches?.(':lang(de)') || root.querySelector?.('[lang^="de"]'))) return;
		dictionary ||= load('/demos/s-print/js/vendor/hyphen.js').then(() => load('/demos/s-print/js/vendor/de-1996.js')).then(() => window.createHyphenator(window.hyphenationPatternsDe1996, { minWordLength: 8 }));
		const hyphenate = await dictionary;
		const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
		let node;
		while ((node = walker.nextNode())) {
			if (!node.parentElement.matches(':lang(de)') || node.parentElement.closest('script,style,code,pre') || node.data.includes('\u00ad')) continue;
			const result = node.data.replace(/[\p{L}\p{M}]{8,}/gu, word => {
				const pieces = hyphenate(word).split('\u00ad');
				let joined = '', pending = '';
				for (const piece of pieces) {
					pending += piece;
					if (pending.length >= 2 && word.length - joined.replaceAll('\u00ad', '').length - pending.length >= 2) {
						joined += pending + '\u00ad';
						pending = '';
					}
				}
				return joined + pending;
			});
			if (result !== node.data) node.data = result;
		}
	};
	window.prepareGermanText = prepare;
	prepare().catch(console.error);
	let queued = false;
	new MutationObserver(() => {
		if (queued) return;
		queued = true;
		queueMicrotask(() => { queued = false; prepare().catch(console.error); });
	}).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['lang'] });
})();
