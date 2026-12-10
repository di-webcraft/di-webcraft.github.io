/* Shared site interactions. */
(() => {
	const onReady = (callback) => {
		if (document.readyState === 'loading') {
			document.addEventListener('DOMContentLoaded', callback, { once: true });
		} else {
			callback();
		}
	};

	onReady(() => {
		initHeaderMenu();
		initTeamProfileModal();
		initSiteSliders();
		initStickyHeader();
		initContactForms();
	});

	function initHeaderMenu() {
		const header = document.querySelector('.site-header--primary');
		const toggle = header?.querySelector('[data-header-menu]');
		const navigation = header?.querySelector('.site-header__middle');
		if (!toggle || !navigation || header.dataset.headerReady === 'true') return;
		header.dataset.headerReady = 'true';
		const spacer = document.createElement('div');
		spacer.className = 'site-header__spacer';
		spacer.setAttribute('aria-hidden', 'true');
		header.after(spacer);
		const syncHeight = () => { spacer.style.height = `${header.getBoundingClientRect().height}px`; };
		syncHeight();
		if ('ResizeObserver' in window) new ResizeObserver(syncHeight).observe(header);
		else window.addEventListener('resize', syncHeight);
		const compact = window.matchMedia('(max-width: 75rem)');
		const hoverPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
		let menuAnimation = null;
		const setMenuOpen = open => {
			const startHeight = navigation.getBoundingClientRect().height;
			const startOpacity = getComputedStyle(navigation).opacity;
			menuAnimation?.cancel();
			menuAnimation = null;
			navigation.style.overflow = '';
			navigation.classList.toggle('is-open', open);
			navigation.inert = compact.matches && !open;
			toggle.setAttribute('aria-expanded', String(open));
			toggle.setAttribute('aria-label', open ? 'Menü schliessen' : 'Menü öffnen');
			if (!compact.matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
			const endHeight = navigation.getBoundingClientRect().height;
			navigation.style.overflow = 'hidden';
			menuAnimation = navigation.animate([
				{ height: `${startHeight}px`, opacity: startOpacity, visibility: 'visible' },
				{ height: `${endHeight}px`, opacity: open ? 1 : 0, visibility: 'visible' }
			], { duration: 280, easing: 'cubic-bezier(.22, 1, .36, 1)' });
			menuAnimation.onfinish = () => { navigation.style.overflow = ''; menuAnimation = null; };
		};
		navigation.inert = compact.matches;
		const buttons = [...navigation.querySelectorAll('[data-header-submenu]')];
		const setSubmenu = (button, open) => {
			if (open) buttons.filter(other => other !== button).forEach(other => {
				other.setAttribute('aria-expanded', 'false');
				other.parentElement.classList.remove('is-submenu-open');
			});
			button.setAttribute('aria-expanded', String(open));
			button.parentElement.classList.toggle('is-submenu-open', open);
		};
		const closeMenu = () => {
			setMenuOpen(false);
			buttons.forEach(button => {
				button.setAttribute('aria-expanded', 'false');
				button.parentElement.classList.remove('is-submenu-open');
			});
		};
		toggle.addEventListener('click', () => {
			if (toggle.getAttribute('aria-expanded') === 'true') return closeMenu();
			setMenuOpen(true);
		});
		buttons.forEach((button, index) => {
			const item = button.parentElement;
			const submenu = item.querySelector('ul');
			submenu.id = `site-header-submenu-${index}`;
			button.setAttribute('aria-controls', submenu.id);
			button.addEventListener('click', () => {
				const open = button.getAttribute('aria-expanded') !== 'true';
				setSubmenu(button, open);
			});
			const reflectState = () => {
				if (!compact.matches && hoverPointer.matches) setSubmenu(button, item.matches(':hover, :focus-within'));
			};
			item.addEventListener('pointerenter', reflectState);
			item.addEventListener('pointerleave', reflectState);
			item.addEventListener('focusin', reflectState);
			item.addEventListener('focusout', () => requestAnimationFrame(reflectState));
		});
		document.addEventListener('keydown', event => {
			if (event.key === 'Escape' && header.contains(document.activeElement)) {
				closeMenu();
				if (compact.matches) toggle.focus();
				else document.activeElement.blur();
			}
		});
		document.addEventListener('click', event => {
			if (!header.contains(event.target)) closeMenu();
		});
		compact.addEventListener('change', closeMenu);
	}

	function initTeamProfileModal() {
		const page = document.querySelector('.site-main--team');
		if (!page) return;
		let active = null;
		const dialog = document.createElement('dialog');
		dialog.className = 'team-profile-modal';
		dialog.setAttribute('aria-labelledby', 'team-profile-modal-title');
		dialog.innerHTML = '<div class="team-profile-modal__inner"><button class="team-profile-modal__close" type="button" aria-label="Schliessen">&times;</button><header class="team-profile-modal__header"><img alt=""><div><h2 id="team-profile-modal-title"></h2><p></p></div></header><div class="team-profile-modal__content"></div></div>';
		document.body.append(dialog);
		const content = dialog.querySelector('.team-profile-modal__content');
		const readLines = (element) => (element?.innerText || '')
			.split(/\r?\n/)
			.map((line) => line.trim())
			.filter(Boolean)
			.join(' В· ');

		const resetActive = () => {
			if (!active) return;
			active.item.removeAttribute('data-profile-open');
			active.summary.setAttribute('aria-expanded', 'false');
			active = null;
		};
		const closeModal = () => {
			if (dialog.open) dialog.close();
			resetActive();
		};
		const openProfile = (column, item, summary) => {
			if (active?.item === item && dialog.open) return;
			closeModal();
			active = { item, summary };
			item.setAttribute('data-profile-open', 'true');
			summary.setAttribute('aria-expanded', 'true');
			populateModal(column);
			dialog.showModal();
		};
		const populateModal = (column) => {
			const name = column.querySelector('.team-card h3')?.textContent.trim() || '';
			const role = readLines(column.querySelector('.team-card__role:not([aria-hidden])'));
			const qualification = readLines(column.querySelector('.team-card__qualification'));
			const photo = column.querySelector('.team-card__image img');
			const image = dialog.querySelector('.team-profile-modal__header img');
			image.hidden = !photo;
			if (photo) {
				image.src = photo.currentSrc || photo.src;
				image.alt = name;
			}
			dialog.querySelector('.team-profile-modal__header h2').textContent = name;
			dialog.querySelector('.team-profile-modal__header p').textContent = [role, qualification].filter(Boolean).join(' В· ');
			const region = column.querySelector('.team__profile[role="region"]');
			if (region) content.replaceChildren(region.cloneNode(true));
		};

		dialog.querySelector('.team-profile-modal__close').addEventListener('click', closeModal);
		dialog.addEventListener('close', resetActive);
		dialog.addEventListener('click', (event) => {
			if (event.target === dialog) closeModal();
		});
		page.querySelectorAll('.team__item').forEach((column) => {
			const item = column.querySelector('.team__accordion-item');
			const summary = item?.querySelector('summary');
			const region = item?.querySelector('[role="region"]');
			const card = column.querySelector('.team-card');
			if (!item || !summary || !region || !card) return;
			summary.setAttribute('aria-expanded', 'false');
			summary.addEventListener('click', (event) => {
				event.preventDefault();
				if (active?.item === item && dialog.open) {
					closeModal();
					return;
				}
				openProfile(column, item, summary);
			});
			const name = card.querySelector('h3')?.textContent.trim();
			card.setAttribute('tabindex', '0');
			card.setAttribute('role', 'group');
			card.setAttribute('aria-haspopup', 'dialog');
			if (name) card.setAttribute('aria-label', `${name}: Profil öffnen`);
			card.addEventListener('click', (event) => {
				if (event.target.closest('a, button, summary')) return;
				openProfile(column, item, summary);
			});
			card.addEventListener('keydown', (event) => {
				if (event.target !== card || !['Enter', ' '].includes(event.key)) return;
				event.preventDefault();
				openProfile(column, item, summary);
			});
		});
	}
	// Only the two carousel behaviours used by this site: fade and looping track.
	function initSiteSliders() {
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
		function mount(root, { fade = false, scope, previews, previous, next }) {
			if (!root) return;
			const track = root.querySelector('.swiper-wrapper');
			const slides = [...track.children];
			if (slides.length < 2) return;
			let index = 0, position = 1, timer, settleTimer, drag, suppressClick = false;
			const buttons = [...scope.querySelectorAll(previews)];
			const wrap = value => (value % slides.length + slides.length) % slides.length;
			const duration = () => reduced.matches ? 0 : fade ? 210 : window.innerWidth >= 1200 ? 700 : 400;
			root.classList.add(fade ? 'site-slider--fade' : 'site-slider--track');
			if (!fade) {
				const clone = slide => {
					const copy = slide.cloneNode(true);
					copy.dataset.sliderClone = '';
					copy.removeAttribute('id');
					copy.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
					copy.inert = true;
					copy.setAttribute('aria-hidden', 'true');
					return copy;
				};
				track.prepend(clone(slides.at(-1)));
				track.append(clone(slides[0]));
			}
			const step = () => root.clientWidth - parseFloat(getComputedStyle(root).paddingLeft) - parseFloat(getComputedStyle(root).paddingRight) + 30;
			const paint = (animate = false, offset = 0) => {
				track.style.transitionDuration = `${animate ? duration() : 0}ms`;
				if (!fade) track.style.transform = `translate3d(${-position * step() + offset}px,0,0)`;
				[...track.children].forEach((slide, slot) => {
					const active = fade ? slot === index : slot === position;
					if (active) slide.querySelectorAll('[data-slide-srcset], [data-slide-src]').forEach(image => {
						if (image.dataset.slideSrcset) { image.srcset = image.dataset.slideSrcset; delete image.dataset.slideSrcset; }
						if (image.dataset.slideSrc) { image.src = image.dataset.slideSrc; delete image.dataset.slideSrc; }
					});
					slide.classList.toggle('swiper-slide-active', active);
					slide.classList.toggle('swiper-slide-next', !fade && slot === position + 1);
					slide.classList.toggle('swiper-slide-prev', !fade && slot === position - 1);
					slide.inert = !active || slide.hasAttribute('data-slider-clone');
					slide.setAttribute('aria-hidden', String(!active || slide.hasAttribute('data-slider-clone')));
				});
				root.dataset.sliderIndex = index;
				buttons.forEach((button, i) => {
					if (i === index) button.setAttribute('aria-current', 'true');
					else button.removeAttribute('aria-current');
				});
			};
			const normalize = () => {
				clearTimeout(settleTimer);
				position = index + 1;
				paint();
			};
			const schedule = () => {
				clearTimeout(timer);
				if (fade && !reduced.matches && !document.hidden) timer = setTimeout(() => go(index + 1), 8000);
			};
			const go = value => {
				normalize();
				// Commit the normalized loop position before starting the next transition.
				void track.offsetWidth;
				position = value === index + 1 ? index + 2 : value === index - 1 ? index : wrap(value) + 1;
				index = wrap(value);
				paint(true);
				settleTimer = setTimeout(normalize, duration() + 30);
				schedule();
			};
			const control = (selector, delta) => {
				const button = scope.querySelector(selector);
				button?.addEventListener('click', () => go(index + delta));
				if (button && button.tagName !== 'BUTTON') button.addEventListener('keydown', event => {
					if (['Enter', ' '].includes(event.key)) { event.preventDefault(); go(index + delta); }
				});
			};
			control(previous, -1);
			control(next, 1);
			buttons.forEach((button, i) => {
				button.addEventListener('click', () => go(i));
				button.addEventListener('keydown', event => {
					if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
					event.preventDefault();
					const target = event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : wrap(i + (event.key === 'ArrowLeft' ? -1 : 1));
					buttons[target].focus();
					go(target);
				});
			});
			root.addEventListener('dragstart', event => event.preventDefault());
			root.addEventListener('pointerdown', event => {
				if (!event.isPrimary || event.button !== 0 || event.target.closest('a, button, input, textarea, .swiper-no-swiping')) return;
				normalize();
				drag = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, horizontal: false };
			});
			root.addEventListener('pointermove', event => {
				if (!drag || drag.id !== event.pointerId) return;
				const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
				if (!drag.horizontal && Math.abs(dy) > Math.max(8, Math.abs(dx))) { drag = null; return; }
				if (!drag.horizontal && Math.abs(dx) > 8) {
					drag.horizontal = true;
					root.setPointerCapture(event.pointerId);
				}
				if (!drag.horizontal) return;
				drag.dx = dx;
				if (!fade) paint(false, dx);
			});
			const finish = event => {
				if (!drag || drag.id !== event.pointerId) return;
				const gesture = drag;
				drag = null;
				if (root.hasPointerCapture(event.pointerId)) root.releasePointerCapture(event.pointerId);
				suppressClick = gesture.horizontal;
				setTimeout(() => { suppressClick = false; }, 0);
				if (event.type !== 'pointercancel' && Math.abs(gesture.dx) > Math.min(60, root.clientWidth * .15)) go(index + (gesture.dx < 0 ? 1 : -1));
				else paint(true);
			};
			root.addEventListener('pointerup', finish);
			root.addEventListener('pointercancel', finish);
			window.addEventListener('pointerup', finish);
			root.addEventListener('click', event => { if (suppressClick) { event.preventDefault(); event.stopPropagation(); } }, true);
			new ResizeObserver(normalize).observe(root);
			reduced.addEventListener('change', () => { normalize(); schedule(); });
			document.addEventListener('visibilitychange', schedule);
			paint();
			schedule();
		}
		const hero = document.querySelector('.banner__slider');
		if (hero) {
			mount(hero, { fade: true, scope: hero.parentElement, previews: '[data-banner-slide]', previous: '.banner-slider-button-prev', next: '.banner-slider-button-next' });
			setTimeout(() => hero.parentElement.querySelector('.banner-slider-nav--inline')?.classList.add('is-ready'), 1000);
		}
		const reviews = document.querySelector('.two-item-carousel');
		if (reviews) mount(reviews, { scope: reviews.closest('.testimonial'), previews: '[data-review-slide]', previous: '.slider-button-prev', next: '.slider-button-next' });
	}

	function initContactForms() {
		document.querySelectorAll('[data-contact-form]').forEach(form => {
			if (form.dataset.contactReady) return;
			form.dataset.contactReady = 'true';
			const status = form.querySelector('.contact-form__status');
			const button = form.querySelector('[type="submit"]');
			let submissionBody = '', submissionKey = '';
			form.addEventListener('submit', async event => {
				event.preventDefault();
				if (form.getAttribute('aria-busy') === 'true' || !form.reportValidity()) return;
				form.setAttribute('aria-busy', 'true');
				button.disabled = true;
				status.hidden = true;
				status.removeAttribute('data-state');
				try {
					const body = new URLSearchParams(new FormData(form)).toString();
					if (!submissionKey || submissionBody !== body) {
						submissionBody = body;
						submissionKey = [...crypto.getRandomValues(new Uint8Array(16))].map(v => v.toString(16).padStart(2, '0')).join('');
					}
					const action = new URL(form.action, location.href);
					if (action.origin !== location.origin) throw new Error('Die Formularadresse ist ungültig.');
					const tokenResponse = await fetch(new URL('contact-token.php', action), {
						credentials: 'same-origin', cache: 'no-store', redirect: 'error',
						headers: { Accept: 'application/json' }, referrerPolicy: 'no-referrer'
					});
					const token = await tokenResponse.json();
					if (!tokenResponse.ok || !token.success || !/^[a-f0-9]{64}$/.test(token.token || '')) {
						throw new Error(token.message || 'Die Sicherheitsprüfung ist momentan nicht verfügbar.');
					}
					const response = await fetch(action, {
						method: 'POST', body: new URLSearchParams(body),
						credentials: 'same-origin', cache: 'no-store', redirect: 'error', referrerPolicy: 'no-referrer',
						headers: { Accept: 'application/json', 'X-CSRF-Token': token.token, 'X-Request-ID': submissionKey }
					});
					const result = await response.json();
					if (!response.ok || !result.success) throw new Error(result.message || 'Der Versand ist fehlgeschlagen.');
					document.dispatchEvent(new CustomEvent('pangea:form-success', {detail:{formType:'contact'}}));
					form.reset();
					submissionKey = ''; submissionBody = '';
					status.textContent = result.message;
				} catch (error) {
					status.dataset.state = 'error';
					status.textContent = error instanceof SyntaxError || error instanceof TypeError
						? 'Der Versand ist momentan nicht möglich. Bitte versuchen Sie es später erneut.'
						: error.message;
				} finally {
					form.removeAttribute('aria-busy');
					button.disabled = false;
					status.hidden = false;
					status.focus();
				}
			});
		});
	}

	function initStickyHeader() {
		const header = document.querySelector('.site-header');
		if (!header) return;
		const update = () => header.classList.toggle('fixed-header', window.scrollY > 0);
		window.addEventListener('scroll', update, { passive: true });
		window.addEventListener('load', update, { once: true });
		update();
	}
})();
