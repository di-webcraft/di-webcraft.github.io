const toggle = document.querySelector('[data-toggle]')
const sidebar = toggle.closest('#sidebar')
const panel = document.getElementById(toggle.getAttribute('aria-controls'))
const compact = matchMedia('(max-width: 1099.98px)')

function setMenu(open) {
	toggle.setAttribute('aria-expanded', String(open))
	toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню')
	if (open) panel.scrollTop = 0
}

toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'))
compact.addEventListener('change', () => setMenu(false))
document.addEventListener('click', event => {
	if (!sidebar.contains(event.target) || event.target.closest('a')) setMenu(false)
})
document.addEventListener('keydown', event => {
	if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
		setMenu(false)
		toggle.focus()
	}
})
sidebar.addEventListener('focusout', event => {
	if (event.relatedTarget && !sidebar.contains(event.relatedTarget)) setMenu(false)
})

for (const region of document.querySelectorAll('.specifications, .data-table:has(table)')) {
	region.tabIndex = 0
	region.setAttribute('role', 'region')
	region.setAttribute('aria-label', 'Таблица характеристик')
}

const root = new URL('../', document.currentScript.src)
const navigation = document.querySelector('[data-navigation]')
const page = location.pathname.replace(/\/$/, '/index.html')

for (const link of navigation.querySelectorAll('a')) {
	if (link.pathname !== page) continue
	link.setAttribute('aria-current', 'page')
	link.parentElement.classList.add('navigation__item--current')
}

for (const [i, button] of navigation.querySelectorAll('[data-submenu]').entries()) {
	const menu = button.nextElementSibling
	menu.id = 'submenu-' + i
	button.setAttribute('aria-controls', menu.id)
	function expand(open) {
		button.setAttribute('aria-expanded', open)
		button.classList.toggle('navigation__toggle--open', open)
		menu.classList.toggle('navigation__submenu--open', open)
	}
	expand(!!menu.querySelector('[aria-current]'))
	button.addEventListener('click', () => expand(button.getAttribute('aria-expanded') !== 'true'))
}

function normalize(text) {
	return text.toLowerCase().replace(/ё/g, 'е').replace(/[‐‑–—]/g, '-')
}

document.querySelector('[data-search]').addEventListener('submit', event => {
	event.preventDefault()
	const words = normalize(event.target.elements.s.value.trim()).split(/\s+/).filter(Boolean)
	if (!words.length) return
	const hits = window.NK_INDEX.filter(([, name, text]) => {
		const data = normalize(text + ' ' + name)
		return words.every(word => data.includes(word))
	})
	const box = document.createElement('article')
	box.className = 'article'
	const section = document.createElement('div')
	section.className = 'article__content results'
	const title = document.createElement('h1')
	title.textContent = 'Результаты поиска (' + hits.length + ')'
	section.append(title)
	if (!hits.length) section.append('Совпадений нет. Попробуйте другую модель или название.')
	for (const [url, name] of hits) {
		const p = document.createElement('p')
		const a = document.createElement('a')
		a.href = new URL(url, root)
		a.textContent = name
		p.append(a)
		section.append(p)
	}
	box.append(section)
	document.getElementById('main').replaceChildren(box)
	const trail = document.querySelector('.breadcrumbs')
	if (trail) trail.hidden = true
	setMenu(false)
	title.tabIndex = -1
	title.focus({preventScroll: true})
	box.scrollIntoView()
})

document.querySelector('[data-print]')?.addEventListener('click', () => window.print())
document.querySelector('[data-survey]')?.addEventListener('submit', event => {
	event.preventDefault()
	const rows = Array.from(new FormData(event.target), ([key, value]) => key + ' ' + value)
	const a = document.createElement('a')
	a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.join('\r\n')], {type: 'text/plain;charset=utf-8'}))
	a.download = 'NKEMZ-oprosny-list.txt'
	a.click()
	setTimeout(() => URL.revokeObjectURL(a.href), 3000)
})
