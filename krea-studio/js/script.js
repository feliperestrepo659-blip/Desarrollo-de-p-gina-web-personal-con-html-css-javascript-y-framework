/* ============================================================
   KREA STUDIO — JavaScript principal
   Autor: Felipe Restrepo
   Asignatura: Herramientas de Programación III
   ============================================================ */

/* ---------- Navbar: efecto scroll ---------- */
(function initNavbarScroll() {
  const navbar = document.querySelector('.navbar-krea');
  if (!navbar) return;

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------- Animaciones de entrada con IntersectionObserver ---------- */
(function initFadeIn() {
  const elements = document.querySelectorAll('.fade-in-up');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Escalonado suave
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, i * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  elements.forEach(el => observer.observe(el));
})();

/* ---------- Marcar enlace activo en la navbar ---------- */
(function markActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-krea .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
})();

/* ---------- Contador animado (hero stats) ---------- */
function animateCounter(el, target, duration = 1800) {
  let start = 0;
  const increment = target / (duration / 16);
  const step = () => {
    start += increment;
    if (start < target) {
      el.textContent = Math.floor(start) + (el.dataset.suffix || '');
      requestAnimationFrame(step);
    } else {
      el.textContent = target + (el.dataset.suffix || '');
    }
  };
  requestAnimationFrame(step);
}

(function initCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.counter, 10);
        animateCounter(entry.target, target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

/* ============================================================
   VALIDACIÓN DEL FORMULARIO DE CONTACTO
   Requisito obligatorio según guía: sin alert(), mensajes
   de error/éxito visibles, validación en tiempo real.
   ============================================================ */

(function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  /* --- Helpers --- */
  const getEl  = id => document.getElementById(id);
  const setErr = (inputId, errId, msg) => {
    const input = getEl(inputId);
    const err   = getEl(errId);
    if (!input || !err) return false;
    input.classList.add('is-invalid');
    input.classList.remove('is-valid');
    err.textContent = msg;
    err.classList.add('visible');
    return false;
  };
  const setOk = (inputId, errId) => {
    const input = getEl(inputId);
    const err   = getEl(errId);
    if (!input || !err) return true;
    input.classList.remove('is-invalid');
    input.classList.add('is-valid');
    err.classList.remove('visible');
    return true;
  };

  /* --- Reglas de validación --- */
  const rules = {
    nombre: () => {
      const val = getEl('nombre').value.trim();
      if (val.length < 3) return setErr('nombre', 'err-nombre', 'El nombre debe tener al menos 3 caracteres.');
      return setOk('nombre', 'err-nombre');
    },
    email: () => {
      const val = getEl('email').value.trim();
      const re  = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(val)) return setErr('email', 'err-email', 'Ingresa un correo electrónico válido.');
      return setOk('email', 'err-email');
    },
    servicio: () => {
      const val = getEl('servicio').value;
      if (!val) return setErr('servicio', 'err-servicio', 'Selecciona un servicio.');
      return setOk('servicio', 'err-servicio');
    },
    mensaje: () => {
      const val = getEl('mensaje').value.trim();
      if (val.length < 20) return setErr('mensaje', 'err-mensaje', `El mensaje debe tener al menos 20 caracteres. Actuales: ${val.length}.`);
      return setOk('mensaje', 'err-mensaje');
    },
    terminos: () => {
      const checkbox = getEl('terminos');
      const err      = getEl('err-terminos');
      if (!checkbox.checked) {
        err.textContent = 'Debes aceptar los términos y condiciones.';
        err.classList.add('visible');
        return false;
      }
      err.classList.remove('visible');
      return true;
    }
  };

  /* --- Validación en tiempo real (al escribir / al cambiar) --- */
  ['nombre', 'email', 'mensaje'].forEach(id => {
    const el = getEl(id);
    if (el) el.addEventListener('input', rules[id]);
  });

  const servicioEl = getEl('servicio');
  if (servicioEl) servicioEl.addEventListener('change', rules.servicio);

  const terminosEl = getEl('terminos');
  if (terminosEl) terminosEl.addEventListener('change', rules.terminos);

  /* --- Envío del formulario --- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Ejecutar todas las reglas
    const valid = [
      rules.nombre(),
      rules.email(),
      rules.servicio(),
      rules.mensaje(),
      rules.terminos()
    ].every(Boolean);

    if (!valid) return;

    // Simular envío exitoso
    const btn = form.querySelector('.btn-submit');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Enviando…';
    }

    setTimeout(() => {
      form.reset();
      form.querySelectorAll('.is-valid').forEach(el => el.classList.remove('is-valid'));

      const successMsg = getEl('form-success');
      if (successMsg) successMsg.classList.add('visible');

      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Enviar mensaje';
      }

      // Ocultar el mensaje de éxito después de 6 segundos
      setTimeout(() => {
        if (successMsg) successMsg.classList.remove('visible');
      }, 6000);
    }, 1200);
  });
})();

/* ---------- Lightbox simple para galería ---------- */
(function initGalleryLightbox() {
  const items = document.querySelectorAll('.gallery-item[data-src]');
  if (!items.length) return;

  // Crear overlay
  const overlay = document.createElement('div');
  overlay.id = 'lightbox';
  overlay.innerHTML = `
    <div class="lb-backdrop"></div>
    <div class="lb-content">
      <button class="lb-close" aria-label="Cerrar">&times;</button>
      <img src="" alt="Imagen ampliada" class="lb-img" />
      <p class="lb-caption"></p>
    </div>`;
  overlay.style.cssText = `
    display:none; position:fixed; inset:0; z-index:9999;
    align-items:center; justify-content:center;`;
  document.body.appendChild(overlay);

  const lbImg     = overlay.querySelector('.lb-img');
  const lbCaption = overlay.querySelector('.lb-caption');
  const lbClose   = overlay.querySelector('.lb-close');
  const lbBd      = overlay.querySelector('.lb-backdrop');

  const style = document.createElement('style');
  style.textContent = `
    #lightbox { display:none; }
    #lightbox.open { display:flex !important; }
    .lb-backdrop { position:absolute; inset:0; background:rgba(26,17,8,0.92); }
    .lb-content  { position:relative; z-index:1; max-width:90vw; text-align:center; }
    .lb-img      { max-height:80vh; max-width:88vw; border-radius:12px; box-shadow:0 20px 60px rgba(0,0,0,0.5); }
    .lb-caption  { color:rgba(255,255,255,0.7); margin-top:0.8rem; font-size:0.9rem; }
    .lb-close    { position:absolute; top:-40px; right:0; background:none; border:none;
                   color:#fff; font-size:2rem; cursor:pointer; line-height:1; }`;
  document.head.appendChild(style);

  const open = (src, caption) => {
    lbImg.src = src;
    lbCaption.textContent = caption || '';
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    lbImg.src = '';
  };

  items.forEach(item => {
    item.style.cursor = 'zoom-in';
    item.addEventListener('click', () => open(item.dataset.src, item.dataset.caption));
  });
  lbClose.addEventListener('click', close);
  lbBd.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
