(() => {
 const init = () => {
  const form = document.querySelector('[data-anmeldeformular]');
  if (!form) return;
  const status = form.querySelector('[data-form-status]');
  const button = form.querySelector('[type="submit"]');
  const phone = form.querySelector('[name="agency_phone"]');
  phone.addEventListener('input', () => {
   let digits = 0;
   const value = phone.value.replace(/[0-9]/g, digit => ++digits <= 15 ? digit : '');
   if (value !== phone.value) phone.value = value;
   phone.setCustomValidity(value && (!/^\+?[0-9\s().\/-]+$/.test(value) || !/[0-9]/.test(value)) ? 'Bitte geben Sie eine gültige Telefonnummer mit höchstens 15 Ziffern ein.' : '');
  });
  let submissionKey = '', previousBody = '';
  form.addEventListener('submit', async event => {
   event.preventDefault();
   if (form.getAttribute('aria-busy') === 'true' || !form.reportValidity()) return;
   form.setAttribute('aria-busy', 'true'); button.disabled = true; status.hidden = true;
   try {
    const body = new URLSearchParams(new FormData(form)).toString();
    if (!submissionKey || body !== previousBody) {
     submissionKey = [...crypto.getRandomValues(new Uint8Array(16))].map(v => v.toString(16).padStart(2, '0')).join('');
     previousBody = body;
    }
    const action = new URL(form.action, location.href);
    if (action.origin !== location.origin) throw new Error('Die Formularadresse ist ungültig.');
    const options = {credentials:'same-origin', cache:'no-store', redirect:'error', referrerPolicy:'no-referrer'};
    const tokenResponse = await fetch(new URL('form-token.php', action), {...options, headers:{Accept:'application/json'}});
    const token = await tokenResponse.json();
    if (!tokenResponse.ok || !token.success) throw new Error(token.message || 'Die Sicherheitsprüfung ist momentan nicht verfügbar.');
    const response = await fetch(action, {...options, method:'POST', body:new URLSearchParams(body), headers:{Accept:'application/json', 'X-CSRF-Token':token.token, 'X-Request-ID':submissionKey}});
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message || 'Die Anfrage konnte nicht gesendet werden.');
    document.dispatchEvent(new CustomEvent('pangea:form-success', {detail:{formType:'fallanfrage'}}));
    status.dataset.state = 'success'; status.textContent = result.message;
    form.reset(); submissionKey = ''; previousBody = '';
   } catch(error) {
    status.dataset.state = 'error';
    status.textContent = error instanceof SyntaxError || error instanceof TypeError ? 'Die Versandbestätigung konnte nicht abgerufen werden. Bitte versuchen Sie es mit unveränderten Angaben erneut.' : error.message;
   } finally {
    form.removeAttribute('aria-busy'); button.disabled = false; status.hidden = false; status.focus();
   }
  });
 };
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
