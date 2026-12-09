// LUMIONIS Real Estate - Script Principal
// Base copiada de Lumionis/pt-br/assets/js/main.js e adaptada para a vertical imobiliária.
document.addEventListener('DOMContentLoaded', () => {
  // 1. Inicializar Ícones Lucide
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // 2. Navbar no Scroll
  const navbar = document.getElementById('main-nav');
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 30) {
        navbar.classList.add('bg-[#05050a]/95', 'border-white/10', 'shadow-2xl', 'backdrop-blur-xl');
        navbar.classList.remove('bg-transparent', 'border-transparent');
      } else {
        navbar.classList.remove('bg-[#05050a]/95', 'border-white/10', 'shadow-2xl', 'backdrop-blur-xl');
        navbar.classList.add('bg-transparent', 'border-transparent');
      }
    });
  }

  // 3. Menu Mobile (Abertura/Fechamento fluido e sem vazamento de layout)
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.contains('hidden');
      if (isHidden) {
        mobileMenu.classList.remove('hidden');
        requestAnimationFrame(() => {
          mobileMenu.classList.add('active');
        });
        mobileToggle.setAttribute('aria-expanded', 'true');
      } else {
        mobileMenu.classList.remove('active');
        mobileMenu.classList.add('hidden');
        mobileToggle.setAttribute('aria-expanded', 'false');
      }
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
        mobileMenu.classList.add('hidden');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 4. Hero Particle Canvas (Totalmente contido na largura da tela)
  const canvas = document.getElementById('hero-canvas');
  if (canvas && canvas.parentElement) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = Math.min(canvas.parentElement.offsetWidth, window.innerWidth);
    let height = canvas.height = canvas.parentElement.offsetHeight;

    window.addEventListener('resize', () => {
      if (canvas.parentElement) {
        width = canvas.width = Math.min(canvas.parentElement.offsetWidth, window.innerWidth);
        height = canvas.height = canvas.parentElement.offsetHeight;
      }
    });

    const particles = [];
    const count = window.innerWidth < 768 ? 20 : 50;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        size: Math.random() * 2 + 0.8,
        color: Math.random() > 0.4 ? 'rgba(0, 245, 255, ' : 'rgba(139, 92, 246, '
      });
    }

    let mouse = { x: -1000, y: -1000 };
    window.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    function render() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color + '0.7)';
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 95) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(139, 92, 246, ${0.16 * (1 - dist / 95)})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }

      if (!reduceMotion) requestAnimationFrame(render);
    }
    render();
  }

  // 5. Observer de Scroll para Animações
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('opacity-100', 'translate-y-0');
        entry.target.classList.remove('opacity-0', 'translate-y-6');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.reveal-on-scroll').forEach(el => {
    el.classList.add('transition-all', 'duration-700', 'opacity-0', 'translate-y-6');
    observer.observe(el);
  });

  // 6. Formulário de Contato Inteligente (Real Estate) -> mensagem estruturada no WhatsApp
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');
  const formError = document.getElementById('form-error');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const val = (id) => (document.getElementById(id)?.value || '').trim();
      const nome = val('nome');
      const empresa = val('empresa');
      const email = val('email');
      const whatsapp = val('whatsapp');
      const perfil = val('perfil');
      const servico = val('servico');
      const mensagem = val('mensagem');

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      const missing = [];
      if (!nome) missing.push('nome');
      if (!emailOk) missing.push('email');
      if (!mensagem) missing.push('mensagem');

      ['nome', 'email', 'mensagem'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.setAttribute('aria-invalid', missing.includes(id) ? 'true' : 'false');
      });

      if (missing.length) {
        if (formError) {
          formError.textContent = 'Preencha nome, um e-mail válido e o principal desafio para continuar.';
          formError.classList.remove('hidden');
        }
        document.getElementById(missing[0])?.focus();
        return;
      }
      if (formError) formError.classList.add('hidden');

      let textoMsg = `*Contato LUMIONIS Real Estate*\n\n`;
      textoMsg += `*Nome:* ${nome}\n`;
      if (empresa) textoMsg += `*Empresa/CRECI:* ${empresa}\n`;
      textoMsg += `*Perfil:* ${perfil}\n`;
      textoMsg += `*E-mail:* ${email}\n`;
      if (whatsapp) textoMsg += `*WhatsApp:* ${whatsapp}\n`;
      textoMsg += `*Área de interesse:* ${servico}\n\n`;
      textoMsg += `*Principal desafio:*\n${mensagem}`;

      const zapUrl = `https://wa.me/5521998563527?text=${encodeURIComponent(textoMsg)}`;

      if (formFeedback) {
        formFeedback.innerHTML = `
          <div class="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex flex-col gap-3">
            <div class="flex items-center gap-2 font-medium">
              <span class="text-base">✓</span>
              <span>Mensagem organizada com sucesso!</span>
            </div>
            <p class="text-xs text-zinc-300">
              Se o WhatsApp não abriu automaticamente, clique abaixo para continuar a conversa com Gabriel (CEO da LUMIONIS):
            </p>
            <a href="${zapUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs transition-colors">
              <span>Continuar no WhatsApp (+55 21 99856-3527)</span> →
            </a>
          </div>
        `;
        formFeedback.classList.remove('hidden');
      }

      window.open(zapUrl, '_blank', 'noopener');
    });
  }

  // 7. Microinteração 3D Tilt & Flashlight Spotlight (cards dos agentes de IA)
  const canHover = window.matchMedia('(hover: hover)').matches;
  const reduceMotionTilt = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tiltCards = (canHover && !reduceMotionTilt) ? document.querySelectorAll('#agents .agent-card') : [];
  tiltCards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });
});
