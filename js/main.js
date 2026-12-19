document.getElementById('rok').textContent = new Date().getFullYear();

// Formulář ocenění: zprávy přijímá server správce webu (Formuláře, formulare.patrikfanta.cz) a pošle je e-mailem.
const FORMULAR_URL = 'https://formulare.patrikfanta.cz/f/bendlova';
const form = document.getElementById('form-oceneni');
if (form) {
  const nacteno = Date.now();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = form.querySelector('.form__msg');
    const tlacitko = form.querySelector('button[type="submit"]');
    if (!form.checkValidity()) {
      msg.textContent = 'Vyplňte prosím typ, obec, jméno, telefon a potvrďte zpracování údajů.';
      msg.className = 'form__msg form__msg--err';
      form.querySelector(':invalid').focus();
      return;
    }
    const data = {
      'Typ nemovitosti': form.typ.value, 'Obec nebo ulice': form.obec.value, 'Jméno': form.jmeno.value,
      'Telefon': form.telefon.value, 'Poznámka': form.poznamka.value,
      _hp: form.web.value, _t: nacteno, _stranka: location.href
    };
    tlacitko.disabled = true;
    msg.textContent = 'Odesílám…'; msg.className = 'form__msg';
    try {
      const res = await fetch(FORMULAR_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const odp = await res.json().catch(() => ({}));
      if (!res.ok || !odp.ok) throw new Error(odp.chyba || 'chyba');
      form.reset();
      msg.textContent = 'Děkuji, poptávka dorazila. Do druhého dne se vám ozvu.';
      msg.className = 'form__msg form__msg--ok';
    } catch (err) {
      msg.textContent = (err.message && err.message !== 'chyba' && err.message !== 'Failed to fetch' ? err.message + ' ' : 'Odeslání se nepovedlo. ') + 'Zavolejte prosím na 724 521 956.';
      msg.className = 'form__msg form__msg--err';
    } finally { tlacitko.disabled = false; }
  });
}

// Formulář náboru (stránka nabor.html): stejný server, jiný text zprávy
const formN = document.getElementById('form-nabor');
if (formN) {
  const nactenoN = Date.now();
  formN.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = formN.querySelector('.form__msg');
    const tlacitko = formN.querySelector('button[type="submit"]');
    if (!formN.checkValidity()) {
      msg.textContent = 'Vyplň prosím jméno a telefon a potvrď řidičský průkaz a zpracování údajů.';
      msg.className = 'form__msg form__msg--err';
      formN.querySelector(':invalid').focus();
      return;
    }
    const data = {
      'Typ zprávy': 'NÁBOR – zájem o práci makléře', 'Jméno': formN.jmeno.value, 'Telefon': formN.telefon.value,
      'E-mail': formN.email.value, 'O sobě': formN.poznamka.value, 'Řidičský průkaz B': 'ano',
      _hp: formN.web.value, _t: nactenoN, _stranka: location.href
    };
    tlacitko.disabled = true;
    msg.textContent = 'Odesílám…'; msg.className = 'form__msg';
    try {
      const res = await fetch(FORMULAR_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const odp = await res.json().catch(() => ({}));
      if (!res.ok || !odp.ok) throw new Error(odp.chyba || 'chyba');
      formN.reset();
      msg.textContent = 'Děkuji, zpráva dorazila. Ozvu se ti.';
      msg.className = 'form__msg form__msg--ok';
    } catch (err) {
      msg.textContent = (err.message && err.message !== 'chyba' && err.message !== 'Failed to fetch' ? err.message + ' ' : 'Odeslání se nepovedlo. ') + 'Zavolej prosím na 724 521 956.';
      msg.className = 'form__msg form__msg--err';
    } finally { tlacitko.disabled = false; }
  });
}

// Video v sekci O mně: při omezení animací zastavit na prvním snímku
document.querySelectorAll('.omne video').forEach((video) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.removeAttribute('autoplay');
    video.pause();
  }
});


// Pás referencí: pomalu jede sám, myší se dá táhnout, prstem posouvat; při najetí, tažení nebo dotyku se zastaví
const pas = document.querySelector('.pas');
if (pas) {
  const rada = pas.querySelector('.pas__rada');
  [...rada.children].forEach((el) => { const k = el.cloneNode(true); k.setAttribute('aria-hidden', 'true'); rada.appendChild(k); });
  const n = rada.children.length / 2;
  const pulka = () => rada.children[n].offsetLeft - rada.children[0].offsetLeft; // délka jedné sady karet
  let stoji = false, pauzaDo = 0, tah = null, x = 0;
  const klid = () => { pauzaDo = performance.now() + 2500; };
  pas.addEventListener('mouseenter', () => { stoji = true; });
  pas.addEventListener('mouseleave', () => { stoji = false; });
  pas.addEventListener('focusin', () => { stoji = true; });
  pas.addEventListener('focusout', () => { stoji = false; });
  pas.addEventListener('touchstart', klid, { passive: true });
  pas.addEventListener('wheel', klid, { passive: true });
  pas.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    tah = { x: e.clientX, s: pas.scrollLeft }; pas.classList.add('tahne'); pas.setPointerCapture(e.pointerId);
  });
  pas.addEventListener('pointermove', (e) => { if (tah) pas.scrollLeft = tah.s - (e.clientX - tah.x); });
  const pust = () => { if (tah) { tah = null; pas.classList.remove('tahne'); klid(); } };
  pas.addEventListener('pointerup', pust); pas.addEventListener('pointercancel', pust);
  pas.addEventListener('scroll', () => {
    const p = pulka();
    if (pas.scrollLeft >= p) { pas.scrollLeft -= p; if (tah) tah.s -= p; }
    else if (pas.scrollLeft <= 0 && (tah || performance.now() < pauzaDo)) { pas.scrollLeft += p; if (tah) tah.s += p; }
  }, { passive: true });
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let pred = performance.now();
    const krok = (t) => {
      const dt = Math.min(t - pred, 50); pred = t;
      if (!stoji && !tah && t > pauzaDo) { x += dt * 0.035; if (x >= 1) { pas.scrollLeft += Math.floor(x); x -= Math.floor(x); } }
      requestAnimationFrame(krok);
    };
    requestAnimationFrame(krok);
  }
}
