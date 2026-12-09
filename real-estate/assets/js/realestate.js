// LUMIONIS Real Estate - Componentes da vertical imobiliária
// Complementa assets/js/main.js (núcleo reaproveitado do site original).
document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     1. Simulação do agente no hero (mensagens em sequência, em loop)
     ------------------------------------------------------------------ */
  const demo = document.getElementById('agent-demo');
  if (demo && !reduceMotion) {
    const steps = Array.from(demo.querySelectorAll('[data-step]'))
      .sort((a, b) => Number(a.dataset.step) - Number(b.dataset.step));
    const typing = demo.querySelector('.typing');
    const body = demo.querySelector('.agent-demo__body');
    let timers = [];
    let running = false;

    demo.classList.add('is-animated');

    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));

    const play = () => {
      clearTimers();
      steps.forEach(s => s.classList.remove('is-visible'));
      let t = 400;
      steps.forEach((step) => {
        const isAgent = step.classList.contains('msg--out') || step.classList.contains('lead-card');
        if (isAgent && typing) {
          // o indicador "digitando" fica logo antes da mensagem do agente
          later(() => { step.before(typing); typing.classList.add('show'); }, t);
          t += 1100;
          later(() => typing.classList.remove('show'), t);
        }
        later(() => step.classList.add('is-visible'), t);
        t += isAgent ? 1500 : 1300;
      });
      // reinicia o ciclo após uma pausa
      later(() => { if (running) play(); }, t + 4500);
    };

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) { running = true; play(); }
      else if (!entry.isIntersecting && running) {
        running = false;
        clearTimers();
        steps.forEach(s => s.classList.add('is-visible'));
        if (typing) typing.classList.remove('show');
      }
    }, { threshold: 0.3 });
    io.observe(demo);

    if (body) body.setAttribute('aria-label', 'Exemplo de conversa entre cliente e agente de IA');
  }

  /* ------------------------------------------------------------------
     2. Comparação "Operação tradicional" x "Com a LUMIONIS"
     ------------------------------------------------------------------ */
  const compare = document.getElementById('panel-compare');
  const segButtons = document.querySelectorAll('.segmented button[data-mode]');
  if (compare && segButtons.length) {
    const texts = compare.querySelectorAll('.compare-text');
    const render = (mode, animate) => {
      compare.dataset.mode = mode;
      segButtons.forEach(b => {
        const on = b.dataset.mode === mode;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      compare.setAttribute('aria-labelledby', `tab-${mode}`);
      texts.forEach(p => {
        const apply = () => { p.textContent = p.dataset[mode]; p.classList.remove('is-switching'); };
        if (animate && !reduceMotion) { p.classList.add('is-switching'); setTimeout(apply, 180); }
        else apply();
      });
    };
    segButtons.forEach(b => b.addEventListener('click', () => render(b.dataset.mode, true)));
    // navegação por setas entre as abas
    segButtons.forEach((b, i) => b.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const next = segButtons[(i + (e.key === 'ArrowRight' ? 1 : -1) + segButtons.length) % segButtons.length];
      next.focus(); next.click();
    }));
    render(compare.dataset.mode || 'depois', false);
  }

  /* ------------------------------------------------------------------
     3. Pipeline de IA (etapas com avanço automático e controle manual)
     ------------------------------------------------------------------ */
  const pipeline = document.getElementById('pipeline');
  if (pipeline) {
    const buttons = Array.from(pipeline.querySelectorAll('.pipeline-step'));
    const templates = pipeline.querySelectorAll('template[data-step]');
    const output = document.getElementById('pipeline-output');
    const panel = document.getElementById('pipeline-panel');
    const bar = pipeline.querySelector('.pipeline-progress span');
    const DURATION = 6000;
    let current = 0;
    let auto = !reduceMotion;
    let visible = false;
    let start = 0;
    let raf = null;

    const show = (index) => {
      current = index;
      buttons.forEach((b, i) => {
        b.classList.toggle('active', i === index);
        b.classList.toggle('done', i < index);
        b.setAttribute('aria-selected', i === index ? 'true' : 'false');
        b.tabIndex = i === index ? 0 : -1;
      });
      const tpl = templates[index];
      if (tpl && output) {
        output.replaceChildren(tpl.content.cloneNode(true));
        if (window.lucide) window.lucide.createIcons();
      }
      if (bar) bar.style.width = `${(index / (buttons.length - 1)) * 100}%`;
      start = performance.now();
    };

    const tick = (now) => {
      if (auto && visible) {
        const pct = Math.min((now - start) / DURATION, 1);
        panel.style.setProperty('--timer', `${pct * 100}%`);
        if (pct >= 1) show((current + 1) % buttons.length);
      }
      raf = requestAnimationFrame(tick);
    };

    const stopAuto = () => {
      auto = false;
      panel.style.setProperty('--timer', '0%');
    };

    buttons.forEach((b, i) => {
      b.addEventListener('click', () => { stopAuto(); show(i); });
      b.addEventListener('keydown', e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
        stopAuto(); show(n); buttons[n].focus();
      });
    });

    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start = performance.now();
    }, { threshold: 0.35 }).observe(pipeline);

    show(0);
    if (auto) raf = requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------
     4. Destaque do link ativo no menu conforme a seção visível
     ------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = Array.from(navLinks)
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  if (sections.length) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach(a => {
          const on = a.getAttribute('href') === id;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => spy.observe(s));
  }
});
