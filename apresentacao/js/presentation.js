/* ==========================================================================
   ALÉM DO ALGORITMO — Keynote Player Controls
   ========================================================================== */

(function () {
  'use strict';

  const slides = Array.from(document.querySelectorAll('.slide'));
  const total = slides.length;
  const counterEl = document.getElementById('slide-counter');
  const progressEl = document.getElementById('progress-fill');
  const dotsWrap = document.getElementById('hud-dots');
  const prevBtn = document.getElementById('prev-slide');
  const nextBtn = document.getElementById('next-slide');
  const notesDrawer = document.getElementById('notes-drawer');
  const notesToggle = document.getElementById('toggle-notes');
  const closeNotesBtn = document.getElementById('close-notes');
  const notesTitleEl = document.getElementById('notes-slide-title');
  const notesBodyEl = document.getElementById('notes-body');
  const fullscreenBtn = document.getElementById('toggle-fullscreen');
  const printBtn = document.getElementById('print-pdf');

  let currentIndex = 0;

  // Build pagination dots
  slides.forEach(function (slide, idx) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'hud-dot' + (idx === 0 ? ' is-active' : '');
    dot.setAttribute('aria-label', 'Ir para ' + (slide.dataset.title || 'Slide ' + (idx + 1)));
    dot.addEventListener('click', function () {
      goToSlide(idx);
    });
    dotsWrap.appendChild(dot);
  });

  const dots = Array.from(dotsWrap.querySelectorAll('.hud-dot'));

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function updateUI() {
    slides.forEach(function (slide, idx) {
      slide.classList.toggle('is-active', idx === currentIndex);
    });
    dots.forEach(function (dot, idx) {
      dot.classList.toggle('is-active', idx === currentIndex);
    });

    if (counterEl) {
      counterEl.textContent = pad(currentIndex + 1) + ' / ' + pad(total);
    }
    if (progressEl) {
      progressEl.style.width = ((currentIndex + 1) / total) * 100 + '%';
    }

    const activeSlide = slides[currentIndex];
    if (activeSlide && notesTitleEl && notesBodyEl) {
      notesTitleEl.textContent = activeSlide.dataset.title || '';
      notesBodyEl.textContent = activeSlide.dataset.notes || '';
    }
  }

  function goToSlide(index) {
    if (index < 0) index = 0;
    if (index >= total) index = total - 1;
    currentIndex = index;
    updateUI();
  }

  function toggleNotes(forceState) {
    if (!notesDrawer || !notesToggle) return;
    const isOpen = typeof forceState === 'boolean' ? forceState : !notesDrawer.classList.contains('is-open');
    notesDrawer.classList.toggle('is-open', isOpen);
    notesDrawer.setAttribute('aria-hidden', String(!isOpen));
    notesToggle.setAttribute('aria-expanded', String(isOpen));
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(function () {});
    } else {
      document.exitFullscreen().catch(function () {});
    }
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { goToSlide(currentIndex - 1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { goToSlide(currentIndex + 1); });
  if (notesToggle) notesToggle.addEventListener('click', function () { toggleNotes(); });
  if (closeNotesBtn) closeNotesBtn.addEventListener('click', function () { toggleNotes(false); });
  if (fullscreenBtn) fullscreenBtn.addEventListener('click', toggleFullscreen);
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  // Keyboard navigation
  document.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowRight' || event.key === ' ' || event.key === 'PageDown') {
      event.preventDefault();
      goToSlide(currentIndex + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault();
      goToSlide(currentIndex - 1);
    } else if (event.key === 'Home') {
      goToSlide(0);
    } else if (event.key === 'End') {
      goToSlide(total - 1);
    } else if (event.key.toLowerCase() === 'n') {
      toggleNotes();
    } else if (event.key.toLowerCase() === 'f') {
      toggleFullscreen();
    } else if (event.key === 'Escape' && notesDrawer && notesDrawer.classList.contains('is-open')) {
      toggleNotes(false);
    }
  });

  // Touch swipe navigation
  let touchStartX = 0;
  document.addEventListener('touchstart', function (e) {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 50) {
      if (diff < 0) goToSlide(currentIndex + 1);
      else goToSlide(currentIndex - 1);
    }
  }, { passive: true });

  updateUI();
})();
