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
