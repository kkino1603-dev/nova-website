(() => {
  "use strict";

  /* =========================================================
     الوضع الليلي / النهاري
     ========================================================= */
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  if (prefersLight) root.classList.add("light");

  themeToggle.addEventListener("click", () => {
    root.classList.toggle("light");
  });

  /* =========================================================
     قائمة الجوال
     ========================================================= */
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  /* =========================================================
     شفافية / ظل شريط التنقل عند التمرير
     ========================================================= */
  const navbar = document.getElementById("navbar");
  const onScroll = () => {
    navbar.classList.toggle("scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* =========================================================
     الكشف عند التمرير (Reveal on scroll)
     ========================================================= */
  const revealItems = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  revealItems.forEach((item, i) => {
    item.style.transitionDelay = `${Math.min(i % 4, 4) * 70}ms`;
    revealObserver.observe(item);
  });

  /* =========================================================
     عدّاد الإحصائيات في الـ Hero
     ========================================================= */
  const statNumbers = document.querySelectorAll(".stat__num");
  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statsObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  statNumbers.forEach((el) => statsObserver.observe(el));

  /* =========================================================
     نموذج التواصل (محاكاة إرسال)
     ========================================================= */
  const form = document.getElementById("contactForm");
  const formNote = document.getElementById("formNote");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      formNote.textContent = "من فضلك أكمل جميع الحقول المطلوبة بشكل صحيح.";
      return;
    }
    formNote.textContent = "تم إرسال رسالتك بنجاح! سنتواصل معك قريبًا.";
    form.reset();
  });

  /* =========================================================
     خلفية الـ Hero — شبكة نجوم متصلة (Canvas)
     ========================================================= */
  const canvas = document.getElementById("constellation");
  const ctx = canvas.getContext("2d");
  const hero = document.querySelector(".hero");
  let particles = [];
  let width, height, dpr;
  let pointer = { x: null, y: null };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = hero.offsetWidth;
    height = hero.offsetHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initParticles();
  }

  function initParticles() {
    const density = width < 640 ? 22000 : 14000;
    const count = Math.min(90, Math.floor((width * height) / density));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.4 + 0.6,
    }));
  }

  function getColors() {
    const light = root.classList.contains("light");
    return {
      dot: light ? "rgba(11,17,32,0.55)" : "rgba(234,239,251,0.75)",
      line: light ? "11,17,32" : "234,239,251",
      accent: "255,180,84",
    };
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const colors = getColors();
    const linkDist = width < 640 ? 90 : 130;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      if (pointer.x !== null) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 120) {
          p.x += (dx / dist) * 0.6;
          p.y += (dy / dist) * 0.6;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = colors.dot;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.hypot(dx, dy);
        if (dist < linkDist) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          const alpha = (1 - dist / linkDist) * 0.35;
          ctx.strokeStyle = `rgba(${colors.line}, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    if (!reducedMotion) requestAnimationFrame(draw);
  }

  hero.addEventListener("pointermove", (e) => {
    const rect = hero.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
  });
  hero.addEventListener("pointerleave", () => {
    pointer.x = null;
    pointer.y = null;
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });

  resize();
  if (reducedMotion) {
    draw(); // ارسم إطارًا ثابتًا واحدًا فقط
  } else {
    requestAnimationFrame(draw);
  }

  /* إعادة رسم فورية عند تبديل الوضع الليلي/النهاري لتحديث الألوان */
  themeToggle.addEventListener("click", () => {
    if (reducedMotion) draw();
  });
})();
    
