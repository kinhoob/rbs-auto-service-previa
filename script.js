/* RBS AUTO SERVICE - animações (GSAP + ScrollTrigger + Lenis) */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- Header: fundo sólido ao rolar ---------- */
  const header = $('#header');
  const onScroll = () => header.classList.toggle('solid', window.scrollY > 40);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menu mobile fullscreen ---------- */
  const burger = $('#burger'), nav = $('#nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

  /* ---------- Sem GSAP (offline) ou movimento reduzido: site estático ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!window.gsap || !window.ScrollTrigger || reduce) {
    $('.progress').style.display = 'none';
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis (scroll suave) integrado ao ScrollTrigger ---------- */
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const t = $(a.getAttribute('href'));
      if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: 0 }); }
    }));
  }

  const mobile = matchMedia('(max-width: 980px)').matches;

  /* ---------- Indicador de progresso ---------- */
  gsap.to('.progress i', { scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.2 } });

  /* ---------- HERO: roda entra, gira e desacelera; título revela; linha vermelha ---------- */
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.hero-wheel', { scale: 0.45, xPercent: 40, opacity: 0, duration: 1.6 })
    .fromTo('.hero-wheel', { rotation: -720, transformOrigin: '50% 50%' },
            { rotation: 0, duration: 3.2, ease: 'expo.out' }, 0)           // giro rápido -> desaceleração natural
    .fromTo('.hero-wheel', { scale: 1 }, { scale: 1.12, duration: 3.4, ease: 'power2.inOut' }, 1.6) // aproximação
    .fromTo('.hero-redline', { xPercent: 0, opacity: 1 }, { xPercent: 200, duration: 1.4, ease: 'power4.in' }, 0.5)
    .from('.hero .ln > span', { yPercent: 110, duration: 1.1, stagger: 0.12 }, 0.9)
    .from('.hero .kicker, .hero .lead, .hero .actions, .hud', { y: 24, opacity: 0, duration: 0.9, stagger: 0.1 }, 1.5);

  gsap.to('.hero-bg', { yPercent: 12, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- Reveal de textos ---------- */
  $$('[data-reveal]').forEach(el => gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 88%' } }));

  /* ---------- Cards em sequência ---------- */
  ScrollTrigger.batch('.card', { start: 'top 90%',
    onEnter: b => gsap.from(b, { y: 70, opacity: 0, stagger: 0.12, duration: 0.9, ease: 'power3.out', overwrite: true }) });

  /* ---------- Imagens reveladas com clip-path + parallax ---------- */
  $$('.mask').forEach(m => {
    gsap.from(m, { clipPath: 'inset(0 100% 0 0)', duration: 1.3, ease: 'power4.inOut',
      scrollTrigger: { trigger: m, start: 'top 85%' } });
    const ph = $('.par', m);
    if (ph) gsap.fromTo(ph, { yPercent: -8 }, { yPercent: 8, ease: 'none',
      scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('.mask svg path').forEach(p => gsap.from(p, { strokeDashoffset: 300, duration: 2, ease: 'power2.out',
    scrollTrigger: { trigger: p, start: 'top 85%' } }));

  /* ---------- SEÇÃO RODA: scroll controla giro, zoom e parallax ---------- */
  const spin = gsap.timeline({ scrollTrigger: { trigger: '.perf', start: 'top top',
    end: mobile ? '+=120%' : '+=220%', pin: '.perf-stage', scrub: 0.8 } });
  spin.fromTo('.perf-wheel', { rotation: 0, transformOrigin: '50% 50%' },
              { rotation: mobile ? 360 : 900, ease: 'power1.out' }, 0)   // desacelera ao final
      .fromTo('.perf-wheel', { scale: 0.8 }, { scale: 1.25, xPercent: -8, ease: 'none' }, 0)
      .fromTo('.grid-bg', { yPercent: 0 }, { yPercent: -10, ease: 'none' }, 0)
      .fromTo('.perf-copy', { yPercent: 20 }, { yPercent: -10, ease: 'none' }, 0)
      .to('.tags li', { opacity: 1, stagger: 0.18, duration: 0.2 }, 0.15);

  /* ---------- Recalcular após carregar imagens/fontes ---------- */
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
