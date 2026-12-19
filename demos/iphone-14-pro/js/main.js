const navigation = document.querySelector('[data-navigation]')
const toggle = navigation.querySelector('[data-toggle]')
const menu = document.getElementById(toggle.getAttribute('aria-controls'))
const compact = window.matchMedia('(max-width: 860px)')

function setOpen(open) {
	toggle.setAttribute('aria-expanded', String(open))
	toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню')
}

toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'))
menu.addEventListener('click', event => {
	if (event.target.closest('a')) setOpen(false)
})
document.addEventListener('keydown', event => {
	if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
		setOpen(false)
		toggle.focus()
	}
})
function closeOutside(event) {
	if (!menu.contains(event.target) && !toggle.contains(event.target)) setOpen(false)
}
document.addEventListener('click', closeOutside)
document.addEventListener('focusin', closeOutside)
compact.addEventListener('change', () => setOpen(false))
