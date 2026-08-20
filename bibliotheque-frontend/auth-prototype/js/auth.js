/**
 * Logique des formulaires d'authentification (prototype) :
 *  - toggle de visibilité du mot de passe
 *  - soumission avec état de chargement + transition "ouverture de livre"
 *  - OTP 6 chiffres (auto-focus, retour, collage)
 *  - renvoi avec compte à rebours
 *  - états succès / erreur (démo : aucune requête réseau)
 */
(function () {
  'use strict';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  // --- Toggle mot de passe ---
  $$('[data-toggle-password]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = document.getElementById(btn.getAttribute('aria-controls'));
      if (!input) return;
      var show = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(show));
      input.type = show ? 'text' : 'password';
      input.focus();
    });
  });

  // --- Compte à rebours ---
  function startCountdown(btn, countEl, seconds, onDone) {
    btn.disabled = true;
    btn.setAttribute('aria-disabled', 'true');
    var remaining = seconds;
    countEl.textContent = ' (' + remaining + 's)';
    var t = setInterval(function () {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(t);
        btn.disabled = false;
        btn.removeAttribute('aria-disabled');
        countEl.textContent = '';
        if (onDone) onDone();
      } else {
        countEl.textContent = ' (' + remaining + 's)';
      }
    }, 1000);
  }

  // --- OTP ---
  function setupOtp(container) {
    var inputs = $$('.otp__input', container);
    if (!inputs.length) return;

    inputs.forEach(function (input, i) {
      input.addEventListener('input', function () {
        var value = input.value.replace(/[^0-9]/g, '');
        input.value = value;
        input.classList.toggle('is-filled', value.length > 0);
        if (value.length === 1 && i < inputs.length - 1) inputs[i + 1].focus();
      });

      input.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && input.value === '' && i > 0) {
          e.preventDefault();
          inputs[i - 1].focus();
          inputs[i - 1].classList.remove('is-filled');
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          var form = container.closest('form');
          if (form) form.requestSubmit();
        }
      });

      input.addEventListener('paste', function (e) {
        e.preventDefault();
        var text = (e.clipboardData || window.clipboardData).getData('text').replace(/[^0-9]/g, '');
        if (!text) return;
        text.split('').slice(0, inputs.length).forEach(function (digit, j) {
          var target = inputs[i + j];
          if (target) {
            target.value = digit;
            target.classList.add('is-filled');
          }
        });
        var last = Math.min(i + text.length, inputs.length - 1);
        inputs[last].focus();
      });
    });
  }

  $$('.otp').forEach(setupOtp);

  // --- Soumission de formulaire (démo) ---
  var bookOverlay = $('.auth-book');

  function showLoading(btn) {
    btn.classList.add('is-loading');
    btn.setAttribute('aria-busy', 'true');
    btn.setAttribute('disabled', '');
    btn.innerHTML = '<span class="book-loader" aria-hidden="true"><span></span><span></span></span><span>Veuillez patienter</span>';
  }

  function hideLoading(btn, label) {
    btn.classList.remove('is-loading');
    btn.removeAttribute('aria-busy');
    btn.removeAttribute('disabled');
    btn.textContent = label;
  }

  function setStatus(form, type, message) {
    var status = $('.auth-status', form);
    if (!status) return;
    status.innerHTML =
      '<div class="alert alert--' + type + '" role="alert">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (type === 'error'
        ? '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'
        : '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>') +
      '</svg><span>' + message + '</span></div>';
  }

  function playBookTransition(done) {
    if (!bookOverlay) { if (done) done(); return; }
    bookOverlay.classList.add('is-open');
    setTimeout(function () {
      bookOverlay.classList.remove('is-open');
      if (done) done();
    }, 1150);
  }

  $$('form[data-auth]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = $('button[type="submit"]', form);

      var emailInput = $('input[type="email"]', form);
      if (emailInput && !emailInput.checkValidity()) {
        setStatus(form, 'error', 'Veuillez saisir une adresse email valide.');
        emailInput.focus();
        return;
      }

      var pw = $('input[name="password"]', form);
      var pw2 = $('input[name="confirmPassword"]', form);
      if (pw && pw2 && pw.value !== pw2.value) {
        setStatus(form, 'error', 'Les mots de passe ne correspondent pas.');
        pw2.focus();
        return;
      }

      var terms = $('input[name="terms"]', form);
      if (terms && !terms.checked) {
        setStatus(form, 'error', 'Vous devez accepter les conditions d\'utilisation.');
        terms.focus();
        return;
      }

      showLoading(btn);
      setStatus(form, '', '');

      setTimeout(function () {
        playBookTransition(function () {
          hideLoading(btn, form.dataset.submitLabel || 'Valider');
          setStatus(form, 'success', form.dataset.successMessage || 'Opération réussie.');
        });
      }, 500);
    });
  });

  // --- Page "vérification email" (démo) ---
  var verifyState = $('.verify-state');
  if (verifyState) {
    var resendBtn = $('#resend-link');
    var countEl = $('#resend-count');

    if (resendBtn && countEl) {
      resendBtn.addEventListener('click', function () {
        startCountdown(resendBtn, countEl, 30, null);
      });
      startCountdown(resendBtn, countEl, 30, null);
    }

    // Simulation : vérification en cours puis succès
    setTimeout(function () {
      var status = $('.auth-status', verifyState);
      if (status) {
        status.innerHTML =
          '<div class="alert alert--success" role="alert">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>' +
          '</svg><span>Votre adresse email a été vérifiée avec succès.</span></div>';
      }
    }, 1400);
  }

  // --- Page 2FA (démo) ---
  var twoFactorForm = $('form[data-two-factor]');
  if (twoFactorForm) {
    var tfResend = $('#tf-resend');
    var tfCount = $('#tf-resend-count');
    if (tfResend && tfCount) {
      tfResend.addEventListener('click', function () {
        startCountdown(tfResend, tfCount, 30, null);
      });
      startCountdown(tfResend, tfCount, 30, null);
    }

    twoFactorForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = $('button[type="submit"]', twoFactorForm);
      var value = $$('.otp__input', twoFactorForm).map(function (i) { return i.value; }).join('');

      if (value.length !== 6) {
        twoFactorForm.classList.add('otp--error');
        setStatus(twoFactorForm, 'error', 'Le code doit contenir 6 chiffres.');
        return;
      }
      twoFactorForm.classList.remove('otp--error');

      showLoading(btn);
      setTimeout(function () {
        playBookTransition(function () {
          hideLoading(btn, 'Vérifier');
          setStatus(twoFactorForm, 'success', 'Code vérifié. Bienvenue dans la bibliothèque !');
        });
      }, 500);
    });
  }
})();