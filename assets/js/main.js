/* Chicago Health Initiative — front-end behaviour
   1. Mobile menu toggle (Astra mobile trigger equivalent)
   2. Scroll reveal, reproducing the Spectra "fade" animation used on the
      team blocks and applied to the page sections.
*/
(function () {
  'use strict';

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var panel = document.getElementById('mobile-menu');

  if (toggle && panel) {
    toggle.addEventListener('click', function () {
      var open = panel.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        panel.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) {
        panel.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* ---------- Scroll reveal ---------- */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('.reveal');

  if (reduced || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(items, function (el) { el.classList.add('is-visible'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseInt(el.getAttribute('data-reveal-delay') || '0', 10);
        window.setTimeout(function () { el.classList.add('is-visible'); }, delay);
        observer.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    Array.prototype.forEach.call(items, function (el) { observer.observe(el); });

    /* Anything already in view on load reveals without waiting for a scroll. */
    window.addEventListener('load', function () {
      Array.prototype.forEach.call(document.querySelectorAll('.reveal:not(.is-visible)'), function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-visible');
      });
    });
  }

  /* ---------- Contact form ----------
     Static hosting has no PHP, so the original WPForms handler cannot run.
     Set CHI_FORM_ENDPOINT below to a Formspree (or similar) endpoint and the
     form posts over fetch; leave it empty and the form falls back to opening
     the visitor's mail client with the message pre-filled.
  */
  var CHI_FORM_ENDPOINT = '';            // e.g. 'https://formspree.io/f/xxxxxxxx'
  var CHI_FORM_MAILTO = 'nathanhuntermiller@gmail.com';

  var form = document.getElementById('chi-contact-form');
  if (!form) return;

  var status = document.getElementById('chi-form-status');
  var submit = form.querySelector('.chi-form__submit');
  var submitLabel = submit ? submit.textContent : 'Submit';

  function say(msg) { if (status) status.innerHTML = msg; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;

    var data = new FormData(form);
    var name = ((data.get('first_name') || '') + ' ' + (data.get('last_name') || '')).trim();
    var email = data.get('email') || '';
    var message = data.get('message') || '';

    if (!CHI_FORM_ENDPOINT) {
      var subject = 'Website enquiry from ' + name;
      var lines = 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message;
      window.location.href = 'mailto:' + CHI_FORM_MAILTO +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines);
      say('Opening your email app so you can send the message.');
      return;
    }

    if (submit) { submit.disabled = true; submit.textContent = submit.getAttribute('data-processing') || 'Sending...'; }
    say('');

    fetch(CHI_FORM_ENDPOINT, {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' }
    }).then(function (res) {
      if (!res.ok) throw new Error('Request failed');
      form.reset();
      say('<strong>Thanks for contacting us! We will be in touch with you shortly.</strong>');
    }).catch(function () {
      say('Sorry &mdash; the message could not be sent. Please email us directly at ' + CHI_FORM_MAILTO + '.');
    }).then(function () {
      if (submit) { submit.disabled = false; submit.textContent = submitLabel; }
    });
  });
})();

/* --------------------------------------------------------------------------
   Zeffy popup embed
   Any element with data-zeffy-form="<embed url>" opens that form in an
   overlay. This mirrors Zeffy's own embed script (cachebust param,
   allow="payment", postMessage {id:'zeffy-iframe', open:true} on open, close
   on {id:'zeffy-iframe', close:true}) but adds a visible close button, a
   body scroll lock, focus handling and an origin check -- Zeffy's script
   offers only backdrop-click and Escape, and its mobile panel is full-screen
   with no backdrop, which leaves phone users with no way out.
   -------------------------------------------------------------------------- */
(function () {
  var MESSAGE_ID = 'zeffy-iframe';
  var ALLOWED_ORIGINS = ['https://www.zeffy.com', 'https://zeffy.com', 'https://app.simplyk.io'];
  var CLOSE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18.3 5.71 12 12.01l-6.3-6.3-1.41 1.41 6.3 6.3-6.3 6.3 1.41 1.41 6.3-6.3 6.3 6.3 1.41-1.41-6.3-6.3 6.3-6.3z"/></svg>';

  var triggers = document.querySelectorAll('[data-zeffy-form]');
  if (!triggers.length) return;

  function cachebust(url) {
    var sep = url.indexOf('?') === -1 ? '?' : '&';
    return url + sep + 'cachebust=' + Date.now();
  }

  var backdrop = document.createElement('div');
  backdrop.className = 'zeffy-modal__backdrop';
  document.body.appendChild(backdrop);

  var modals = {};
  var openModal = null;
  var lastFocused = null;

  function close() {
    if (!openModal) return;
    openModal.panel.classList.remove('is-open');
    openModal.panel.setAttribute('aria-hidden', 'true');
    backdrop.classList.remove('is-open');
    document.body.classList.remove('has-zeffy-modal');
    openModal = null;
    if (lastFocused && lastFocused.focus) lastFocused.focus();
    lastFocused = null;
  }

  function build(url) {
    var panel = document.createElement('div');
    panel.className = 'zeffy-modal__panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Donation form');
    panel.setAttribute('aria-hidden', 'true');

    var status = document.createElement('p');
    status.className = 'zeffy-modal__status';
    status.textContent = 'Loading the donation form…';
    panel.appendChild(status);

    var frame = document.createElement('iframe');
    frame.className = 'zeffy-modal__frame';
    frame.title = 'Donation form powered and secured by Zeffy';
    frame.setAttribute('allow', 'payment');
    frame.setAttribute('allowtransparency', 'true');
    frame.addEventListener('load', function () {
      status.classList.add('is-hidden');
    });
    frame.src = cachebust(url);
    panel.appendChild(frame);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'zeffy-modal__close';
    closeBtn.setAttribute('aria-label', 'Close the donation form');
    closeBtn.innerHTML = CLOSE_ICON;
    closeBtn.addEventListener('click', close);
    panel.appendChild(closeBtn);

    document.body.appendChild(panel);
    return { panel: panel, frame: frame, closeBtn: closeBtn };
  }

  function open(url) {
    if (openModal) close();
    var modal = modals[url] || (modals[url] = build(url));
    lastFocused = document.activeElement;
    openModal = modal;
    document.body.classList.add('has-zeffy-modal');
    backdrop.classList.add('is-open');
    modal.panel.classList.add('is-open');
    modal.panel.setAttribute('aria-hidden', 'false');
    if (modal.frame.contentWindow) {
      modal.frame.contentWindow.postMessage({ id: MESSAGE_ID, open: true }, '*');
    }
    modal.closeBtn.focus();
  }

  Array.prototype.forEach.call(triggers, function (trigger) {
    var url = trigger.getAttribute('data-zeffy-form');
    if (!url) return;
    /* Build the iframe up front: Zeffy's form takes a while to cold-start,
       so it is warm by the time someone clicks. */
    modals[url] = modals[url] || build(url);
    trigger.addEventListener('click', function (event) {
      event.preventDefault();
      open(url);
    });
  });

  backdrop.addEventListener('click', close);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' || event.keyCode === 27) close();
  });

  window.addEventListener('message', function (event) {
    if (!event.isTrusted) return;
    if (ALLOWED_ORIGINS.indexOf(event.origin) === -1) return;
    var data = event.data;
    if (data && data.id === MESSAGE_ID && data.close) close();
  }, false);
})();
