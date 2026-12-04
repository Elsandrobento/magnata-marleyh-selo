/* ==========================================================================
   MAGNATA MARLEYH SELO — Interactive Behavior
   ========================================================================== */

(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');

  const header = document.getElementById('topo');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerCloseTriggers = document.querySelectorAll('[data-close-drawer], .mobile-nav-link');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  /* 1. Sticky Header State */
  function updateHeaderState() {
    if (!header) return;
    if (window.scrollY > 36) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }
  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  /* 2. Mobile Drawer Navigation */
  function setDrawerOpen(isOpen) {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle('is-open', isOpen);
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!expanded);
    });
  }

  drawerCloseTriggers.forEach(function (el) {
    el.addEventListener('click', function () {
      setDrawerOpen(false);
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && mobileDrawer && mobileDrawer.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
  });

  /* 3. Active Nav Link Highlighting */
  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach(function (link) {
              const href = link.getAttribute('href');
              link.classList.toggle('is-active', href === '#' + id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* 4. Scroll Reveal Animations */
  const revealNodes = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealNodes.length) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.08 }
    );

    revealNodes.forEach(function (node) {
      revealObserver.observe(node);
    });
  } else {
    revealNodes.forEach(function (node) {
      node.classList.add('is-visible');
    });
  }

  /* 5. Subtle Count-Up Animation for Hero Metrics */
  const metricValues = document.querySelectorAll('.metric-value[data-count]');
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function formatMetric(value, prefix, suffix) {
    const formatted = value >= 1000 ? value.toLocaleString('pt-PT') : String(value);
    return (prefix || '') + formatted + (suffix || '');
  }

  if (!prefersReducedMotion && 'IntersectionObserver' in window && metricValues.length) {
    const metricObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10);
          const prefix = el.dataset.prefix || '';
          const suffix = el.dataset.suffix || '';
          const duration = 900;
          const startTime = performance.now();

          function step(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(target * eased);
            el.textContent = formatMetric(current, prefix, suffix);
            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = formatMetric(target, prefix, suffix);
            }
          }

          requestAnimationFrame(step);
          observer.unobserve(el);
        });
      },
      { threshold: 0.35 }
    );

    metricValues.forEach(function (el) {
      metricObserver.observe(el);
    });
  }

  /* 6. Training Themes Filter */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const trainingCards = document.querySelectorAll('.training-card');

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const category = btn.dataset.filter;

      filterBtns.forEach(function (item) {
        const active = item === btn;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      });

      trainingCards.forEach(function (card) {
        const match = category === 'todos' || card.dataset.category === category;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* 7. Click-to-Inquire from Services & Trainings */
  const contactSection = document.getElementById('contacto');
  const assuntoSelect = document.getElementById('assunto');
  const mensagemInput = document.getElementById('mensagem');
  const nomeInput = document.getElementById('nome');

  function scrollToBooking(subjectValue, customMessage) {
    if (assuntoSelect && subjectValue) {
      const matchingOption = Array.from(assuntoSelect.options).find(function (opt) {
        return opt.value === subjectValue;
      });
      if (matchingOption) {
        assuntoSelect.value = subjectValue;
      }
    }
    if (mensagemInput && customMessage) {
      mensagemInput.value = customMessage;
    }
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () {
        if (nomeInput) nomeInput.focus();
      }, 450);
    }
  }

  document.querySelectorAll('[data-inquire-service]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      const service = trigger.getAttribute('data-inquire-service');
      scrollToBooking(service, 'Olá, gostaria de solicitar mais informações e agendar o serviço: ' + service + '.');
    });
  });

  trainingCards.forEach(function (card) {
    card.addEventListener('click', function () {
      const topic = card.getAttribute('data-training');
      scrollToBooking(
        'Treinamento Corporativo Personalizado',
        'Olá, temos interesse numa proposta de treinamento corporativo personalizado sobre o tema: "' + topic + '".'
      );
    });
  });

  /* 8. Booking Form Dispatch (WhatsApp & E-mail) */
  const bookingForm = document.getElementById('booking-form');
  const feedbackEl = document.getElementById('form-feedback');
  const whatsappBtn = document.getElementById('btn-whatsapp');
  const organizacaoInput = document.getElementById('organizacao');
  const retornoInput = document.getElementById('contacto-retorno');

  function setFeedback(text, isError) {
    if (!feedbackEl) return;
    feedbackEl.textContent = text;
    feedbackEl.classList.toggle('is-error', Boolean(isError));
  }

  function collectFormPayload() {
    const nome = nomeInput ? nomeInput.value.trim() : '';
    const organizacao = organizacaoInput ? organizacaoInput.value.trim() : '';
    const retorno = retornoInput ? retornoInput.value.trim() : '';
    const assunto = assuntoSelect ? assuntoSelect.value : 'Consultoria';
    const mensagem = mensagemInput ? mensagemInput.value.trim() : '';

    if (!nome || !retorno || !mensagem) {
      setFeedback('Por favor, preencha o seu nome, contacto de retorno e mensagem.', true);
      return null;
    }

    setFeedback('', false);
    return { nome, organizacao, retorno, assunto, mensagem };
  }

  function formatInquiryText(data) {
    const lines = [
      'Olá Magnata Marleyh Selo,',
      '',
      'Nome: ' + data.nome
    ];
    if (data.organizacao) lines.push('Empresa / Instituição: ' + data.organizacao);
    lines.push('Contacto de Retorno: ' + data.retorno);
    lines.push('Interesse: ' + data.assunto);
    lines.push('');
    lines.push('Mensagem:');
    lines.push(data.mensagem);
    return lines.join('\n');
  }

  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', function () {
      const data = collectFormPayload();
      if (!data) return;
      const text = encodeURIComponent(formatInquiryText(data));
      const waUrl = 'https://wa.me/244928258818?text=' + text;
      setFeedback('A abrir o WhatsApp com a sua mensagem preenchida...', false);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const data = collectFormPayload();
      if (!data) return;
      const subject = encodeURIComponent('Contacto Portfólio — ' + data.assunto);
      const body = encodeURIComponent(formatInquiryText(data));
      setFeedback('A preparar o envio de e-mail para magnatamarleyhselo@gmail.com...', false);
      window.location.href = 'mailto:magnatamarleyhselo@gmail.com?subject=' + subject + '&body=' + body;
    });
  }

  /* 9. Dynamic Footer Year */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
