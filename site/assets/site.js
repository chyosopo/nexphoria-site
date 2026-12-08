/* Nexphoria static site — small runtime replacing the Next.js client bundle.
   Handles: Shop dropdown, product carousel arrows, "opening soon" panel for
   checkout links (Bask on hold), and form submissions (mailto until a backend exists). */
(function () {
  'use strict';

  var PHONE_DISPLAY = '(888) 368-8290';
  var PHONE_TEL = 'tel:+18883688290';
  var SUPPORT = 'support@nexphoria.com';

  /* ---------- Shop dropdown ---------- */
  document.querySelectorAll('button[aria-controls]').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    function setOpen(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        panel.removeAttribute('inert');
        panel.classList.remove('grid-rows-[0fr]', 'opacity-0');
        panel.classList.add('grid-rows-[1fr]', 'opacity-100');
      } else {
        panel.setAttribute('inert', '');
        panel.classList.add('grid-rows-[0fr]', 'opacity-0');
        panel.classList.remove('grid-rows-[1fr]', 'opacity-100');
      }
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(btn.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('click', function (e) {
      if (!panel.contains(e.target) && e.target !== btn) setOpen(false);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  });

  /* ---------- Product carousel arrows ---------- */
  var scroller = document.querySelector('.snap-x.overflow-x-auto');
  var prev = document.querySelector('button[aria-label="Previous product"]');
  var next = document.querySelector('button[aria-label="Next product"]');
  if (scroller && prev && next) {
    function step() { var card = scroller.querySelector('article'); return card ? card.getBoundingClientRect().width + 24 : 320; }
    function sync() {
      var max = scroller.scrollWidth - scroller.clientWidth - 2;
      prev.setAttribute('aria-disabled', scroller.scrollLeft <= 2 ? 'true' : 'false');
      next.setAttribute('aria-disabled', scroller.scrollLeft >= max ? 'true' : 'false');
    }
    prev.addEventListener('click', function () { scroller.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { scroller.scrollBy({ left: step(), behavior: 'smooth' }); });
    scroller.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  }

  /* ---------- "Opening soon" panel (checkout / labs links on hold) ---------- */
  var style = document.createElement('style');
  style.textContent =
    '.nx-soon{position:fixed;inset:0;z-index:100;display:none;align-items:center;justify-content:center;padding:24px;background:rgba(20,20,20,.55);backdrop-filter:blur(6px)}' +
    '.nx-soon[open]{display:flex}' +
    '.nx-soon__card{position:relative;width:100%;max-width:440px;border-radius:24px;background:#f3f2e8;color:#141414;padding:36px 32px 32px;box-shadow:0 30px 80px rgba(0,0,0,.35);font-family:overusedGrotesk,system-ui,sans-serif}' +
    '.nx-soon__kicker{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#5f5f4f;margin:0 0 12px}' +
    '.nx-soon__title{font-size:28px;line-height:1.1;font-weight:500;margin:0 0 14px;letter-spacing:-.01em}' +
    '.nx-soon__body{font-size:15px;line-height:1.5;color:#595959;margin:0 0 22px}' +
    '.nx-soon__actions{display:flex;flex-wrap:wrap;gap:10px}' +
    '.nx-soon__btn{display:inline-flex;align-items:center;justify-content:center;height:44px;padding:0 20px;border-radius:999px;font-size:14px;font-weight:500;text-decoration:none;border:1px solid #2a2a2a;color:#2a2a2a;background:transparent;cursor:pointer}' +
    '.nx-soon__btn--primary{background:#2a2a2a;color:#fff}' +
    '.nx-soon__close{position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:999px;border:0;background:transparent;font-size:22px;line-height:1;cursor:pointer;color:#737373}' +
    '.nx-soon__close:hover{background:#e8e7d8;color:#141414}' +
    '.nx-note{margin-top:10px;font-size:13px;line-height:1.4;color:#595959}';
  document.head.appendChild(style);

  var dlg = document.createElement('div');
  dlg.className = 'nx-soon';
  dlg.setAttribute('role', 'dialog');
  dlg.setAttribute('aria-modal', 'true');
  dlg.setAttribute('aria-labelledby', 'nx-soon-title');
  dlg.innerHTML =
    '<div class="nx-soon__card">' +
    '<button type="button" class="nx-soon__close" aria-label="Close">&times;</button>' +
    '<p class="nx-soon__kicker">Opening soon</p>' +
    '<h2 id="nx-soon-title" class="nx-soon__title">Lab ordering and checkout open shortly.</h2>' +
    '<p class="nx-soon__body">We are finishing setup with our physician and pharmacy partners. If you want to be first in line, email us and we will let you know the day we open.</p>' +
    '<div class="nx-soon__actions">' +
    '<a class="nx-soon__btn nx-soon__btn--primary" href="mailto:' + SUPPORT + '?subject=Let%20me%20know%20when%20Nexphoria%20opens">Email ' + SUPPORT + '</a>' +
    '<a class="nx-soon__btn" href="' + PHONE_TEL + '">Call ' + PHONE_DISPLAY + '</a>' +
    '</div></div>';
  document.body.appendChild(dlg);
  function openSoon() { dlg.setAttribute('open', ''); dlg.querySelector('.nx-soon__close').focus(); }
  function closeSoon() { dlg.removeAttribute('open'); }
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('nx-soon__close')) closeSoon(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSoon(); });
  document.querySelectorAll('a[data-nx="soon"]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); openSoon(); });
  });

  /* ---------- Forms: mailto fallback until a form backend is connected ---------- */
  function note(form, text) {
    var n = form.querySelector('.nx-note');
    if (!n) { n = document.createElement('p'); n.className = 'nx-note'; form.appendChild(n); }
    n.textContent = text;
  }
  var newsletter = document.getElementById('newsletter-email');
  if (newsletter && newsletter.form) {
    newsletter.form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!newsletter.value || !newsletter.checkValidity()) { note(newsletter.form, 'Please enter a valid email address.'); newsletter.focus(); return; }
      window.location.href = 'mailto:' + SUPPORT + '?subject=Keep%20me%20posted&body=' + encodeURIComponent('Please add ' + newsletter.value + ' to the Nexphoria list.');
      note(newsletter.form, 'Your email app should open with a prefilled message. Send it and we will keep you posted.');
    });
  }
  var contactForm = document.querySelector('main form');
  if (contactForm && !contactForm.contains(newsletter)) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = contactForm;
      var val = function (n) { var el = f.querySelector('[name="' + n + '"], #contact-' + n); return el ? el.value : ''; };
      var topic = (f.querySelector('select') || {}).value || '';
      var msg = (f.querySelector('textarea') || {}).value || '';
      var first = val('firstName') || val('first-name') || val('first_name') || '';
      var last = val('lastName') || val('last-name') || val('last_name') || '';
      var email = val('email');
      if (!msg) { note(f, 'Please write a message first.'); return; }
      var body = 'Name: ' + (first + ' ' + last).trim() + '\nEmail: ' + email + '\nPhone: ' + val('phone') + '\nText message consent: ' + ((f.querySelector('#contact-sms') || {}).checked ? 'Yes' : 'No') + '\nTopic: ' + topic + '\n\n' + msg;
      window.location.href = 'mailto:' + SUPPORT + '?subject=' + encodeURIComponent('Website message' + (topic ? ' — ' + topic : '')) + '&body=' + encodeURIComponent(body);
      note(f, 'Your email app should open with your message prefilled. Send it and we will reply within 1 business day.');
    });
  }
})();
