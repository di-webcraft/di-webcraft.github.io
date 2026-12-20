const chapters = document.querySelector('[data-chapters]')
const marker = chapters.querySelector('[data-marker]')
const links = chapters.querySelectorAll('a')
const articles = [...document.querySelectorAll('[data-article]')]
const hero = document.querySelector('[data-hero]')
const content = hero.querySelector('.hero__content')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const threshold = Array.from({length: 101}, (_, i) => i / 100)
let idle

function showNavigation() {
	chapters.classList.remove('chapters--idle')
	clearTimeout(idle)
	idle = setTimeout(() => chapters.classList.add('chapters--idle'), 1700)
}

function selectChapter(index) {
	links.forEach((link, i) => {
		if (index === i) link.setAttribute('aria-current', 'location')
		else link.removeAttribute('aria-current')
	})
	marker.style.setProperty('--step', index * 100 + '%')
	showNavigation()
}

function updateScene() {
	const progress = Math.min(1, Math.max(0, scrollY / hero.offsetHeight))
	const depth = motion.matches ? 0 : Math.min(1, scrollY / (innerHeight - 150))
	hero.style.setProperty('--sky', -150 * depth + 'px')
	hero.style.setProperty('--peaks', -50 * depth + 'px')
	hero.style.setProperty('--ridge', 20 * depth + 'px')
	// Finish fading before the fixed heading reaches the first article.
	const visibility = Math.max(0, 1 - progress / .55)
	hero.style.setProperty('--visibility', visibility)
	content.inert = visibility === 0
	if (progress < .4) selectChapter(0)
	else if (innerWidth < 1366 || innerHeight <= 720) {
		const index = articles.filter(item => item.getBoundingClientRect().top < innerHeight / 2).length
		if (index && !links[index].hasAttribute('aria-current')) selectChapter(index)
	}
}

const photos = new IntersectionObserver(entries => {
	for (const entry of entries) {
		const article = entry.target.closest('[data-article]')
		const ratio = entry.intersectionRatio
		if (ratio > .6 && innerWidth >= 1366) selectChapter(Number(article.id.split('-').pop()))
		if (entry.boundingClientRect.top < 0 && !motion.matches && innerWidth >= 1366) continue
		const visible = motion.matches || innerWidth < 1366 ? 1 : ratio
		article.style.setProperty('--shift', 50 * (1 - visible) + 'px')
		article.style.setProperty('--reveal', .3 + .7 * visible)
		article.style.setProperty('--dash', Math.min(72, 72 * (visible + .3)) + 'px')
	}
}, {threshold})

const text = new IntersectionObserver(entries => {
	for (const entry of entries) {
		const amount = motion.matches || entry.boundingClientRect.top < 0 ? 0 : 20 * (1 - entry.intersectionRatio)
		entry.target.style.transform = 'translateY(' + amount + 'px)'
	}
}, {threshold})

function observeContent() {
	photos.disconnect()
	text.disconnect()
	document.querySelectorAll('[data-article] picture img').forEach(image => photos.observe(image))
	document.querySelectorAll('[data-rise]').forEach(item => text.observe(item))
	updateScene()
}

links.forEach((link, index) => link.addEventListener('click', () => selectChapter(index)))
chapters.addEventListener('pointerenter', showNavigation)
chapters.addEventListener('focusin', showNavigation)
window.addEventListener('scroll', updateScene, {passive:true})
window.addEventListener('resize', observeContent)
motion.addEventListener('change', observeContent)
observeContent()

const toggle = document.querySelector('[data-toggle]')
const header = toggle.closest('header')
function setMenu(open) {
	toggle.setAttribute('aria-expanded', open)
	toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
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
matchMedia('(max-width: 720px)').addEventListener('change', () => setMenu(false))
