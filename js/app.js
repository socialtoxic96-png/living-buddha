/* =========================================================
   Bodhi Living — Interactive Sanctuary Script
   Zero external dependencies · Pure Vanilla JavaScript
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initBackgroundMedia();
  initMobileNav();
  initHeroQuotes();
  initPillars();
  initEightfoldPath();
  initBreathingSanctuary();
  initMeditationTimer();
  initDailyRhythm();
  initWisdomLibrary();
  initScrollReveal();
});

/* ---------------------------------------------------------
   1. Theme Toggle (Monastery Dusk / Daylight)
   --------------------------------------------------------- */
function initTheme() {
  const html = document.documentElement;
  const btn = document.getElementById("themeToggleBtn");
  const icon = document.getElementById("themeIcon");
  const label = document.getElementById("themeLabel");

  const saved = localStorage.getItem("bodhi-theme") || "dusk";
  applyTheme(saved);

  btn.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "dusk" ? "daylight" : "dusk";
    applyTheme(next);
    localStorage.setItem("bodhi-theme", next);
  });

  function applyTheme(theme) {
    html.setAttribute("data-theme", theme);
    if (theme === "dusk") {
      icon.textContent = "☀";
      label.textContent = "Daylight";
    } else {
      icon.textContent = "☽";
      label.textContent = "Dusk";
    }
  }
}

/* ---------------------------------------------------------
   2. Scroll-Controlled Slow-Play Video + Auto Slow Loop + Canvas
   --------------------------------------------------------- */
function initBackgroundMedia() {
  const video = document.getElementById("bgVideo");
  const canvas = document.getElementById("ambientCanvas");
  const ctx = canvas.getContext("2d");
  const scrollFill = document.getElementById("scrollVideoFill");
  const scrollHint = document.getElementById("scrollHint");

  const navPlayBtn = document.getElementById("videoToggleBtn");
  const navPlayLabel = document.getElementById("videoToggleLabel");
  const navDot = navPlayBtn.querySelector(".btn-dot");
  const heroPlayBtn = document.getElementById("heroVideoPlayBtn");
  const speedBtn = document.getElementById("scrollSpeedBtn");
  const modeBtns = document.querySelectorAll("[data-bg-mode]");
  const customVideoInput = document.getElementById("customVideoInput");

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Modes: "scroll" (scroll-linked slow glide), "auto" (continuous slow loop), "canvas" (golden dust)
  let bgMode = "scroll";
  let isMotionPaused = prefersReduced;
  let videoReady = false;
  let iosPrimed = false;

  // Smooth slow-play glide presets (lower lerp = slower, dreamier inertia on scroll)
  const glidePresets = [
    { key: "ultra", label: "Glide: Ultra Slow", lerp: 0.032, autoRate: 0.45 },
    { key: "gentle", label: "Glide: Gentle", lerp: 0.065, autoRate: 0.65 },
    { key: "direct", label: "Glide: Responsive", lerp: 0.14, autoRate: 0.9 },
  ];
  let glideIdx = 0; // Ultra Slow by default

  // Scroll interpolation state (0.0 at top of page -> 1.0 at bottom of page)
  let scrollTarget = 0;
  let smoothedScroll = 0;
  let lastSeekStamp = 0;

  function computeScrollTarget() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollTarget = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  }

  window.addEventListener("scroll", computeScrollTarget, { passive: true });
  window.addEventListener("resize", computeScrollTarget, { passive: true });
  computeScrollTarget();
  smoothedScroll = scrollTarget;

  // Prepare video metadata for accurate scroll scrubbing
  function onVideoReady() {
    if (video.duration && !isNaN(video.duration)) {
      videoReady = true;
      if (bgMode === "scroll") {
        video.pause();
        const startTime = Math.min(video.duration - 0.05, Math.max(0.01, smoothedScroll * video.duration));
        try {
          video.currentTime = startTime;
        } catch (_) {}
      } else if (bgMode === "auto" && !isMotionPaused) {
        video.playbackRate = glidePresets[glideIdx].autoRate;
        video.play().catch(() => {});
      }
    }
  }

  video.addEventListener("loadedmetadata", onVideoReady);
  video.addEventListener("loadeddata", onVideoReady);
  if (video.readyState >= 1) onVideoReady();

  // iOS / Safari unlock: prime video decoder once on first user interaction so currentTime updates paint immediately
  function primeVideoForMobileScrub() {
    if (iosPrimed || !videoReady) return;
    iosPrimed = true;
    if (bgMode === "scroll") {
      const p = video.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          if (bgMode === "scroll") video.pause();
        }).catch(() => {});
      }
    }
  }
  window.addEventListener("touchstart", primeVideoForMobileScrub, { once: true, passive: true });
  window.addEventListener("wheel", primeVideoForMobileScrub, { once: true, passive: true });

  // Graceful fallback to ambient canvas if video fails to load
  video.addEventListener("error", () => {
    setMode("canvas");
  });

  function updateUI() {
    modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.bgMode === bgMode));
    document.body.classList.toggle("canvas-mode", bgMode === "canvas");

    speedBtn.textContent = glidePresets[glideIdx].label;
    heroPlayBtn.textContent = isMotionPaused ? "Resume Motion" : "Pause Motion";
    navDot.classList.toggle("paused", isMotionPaused);

    if (isMotionPaused) {
      navPlayLabel.textContent = "Paused";
    } else if (bgMode === "scroll") {
      navPlayLabel.textContent = "Scroll Play";
    } else if (bgMode === "auto") {
      navPlayLabel.textContent = "Slow Loop";
    } else {
      navPlayLabel.textContent = "Canvas";
    }

    if (scrollHint) {
      if (isMotionPaused) {
        scrollHint.textContent = "Background motion is paused. Click Resume Motion to continue.";
      } else if (bgMode === "scroll") {
        scrollHint.textContent = "↓ Scroll slowly down or up the page — the background video glides in sync with your scroll";
      } else if (bgMode === "auto") {
        scrollHint.textContent = "Playing continuously in gentle slow motion (" + glidePresets[glideIdx].autoRate + "x speed)";
      } else {
        scrollHint.textContent = "Ambient golden dust & water ripples reacting softly to your scroll";
      }
    }
  }

  function setMode(nextMode) {
    bgMode = nextMode;
    if (bgMode === "scroll") {
      video.pause();
    } else if (bgMode === "auto") {
      if (!isMotionPaused) {
        video.playbackRate = glidePresets[glideIdx].autoRate;
        video.play().catch(() => {});
      }
    } else if (bgMode === "canvas") {
      video.pause();
    }
    updateUI();
  }

  function toggleMotion() {
    isMotionPaused = !isMotionPaused;
    if (isMotionPaused) {
      video.pause();
    } else if (bgMode === "auto") {
      video.playbackRate = glidePresets[glideIdx].autoRate;
      video.play().catch(() => {});
    }
    updateUI();
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      isMotionPaused = false;
      setMode(btn.dataset.bgMode);
    });
  });

  speedBtn.addEventListener("click", () => {
    glideIdx = (glideIdx + 1) % glidePresets.length;
    if (bgMode === "auto" && !isMotionPaused) {
      video.playbackRate = glidePresets[glideIdx].autoRate;
    }
    updateUI();
  });

  navPlayBtn.addEventListener("click", toggleMotion);
  heroPlayBtn.addEventListener("click", toggleMotion);

  // Allow user to preview any local .mp4 / .webm file right in browser with scroll-play
  customVideoInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    videoReady = false;
    video.src = blobUrl;
    video.load();
    isMotionPaused = false;
    setMode("scroll");
  });

  // Ambient Golden Dust & Ripple Canvas (fallback + canvas mode)
  let width = 0;
  let height = 0;
  const motes = Array.from({ length: 46 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.2 + Math.random() * 2.8,
    vy: 0.00018 + Math.random() * 0.00045,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.25 + Math.random() * 0.5,
  }));

  function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  let tick = 0;
  function animationLoop(now) {
    const preset = glidePresets[glideIdx];

    if (!isMotionPaused) {
      // Smoothly ease smoothedScroll toward actual scrollTarget (gives the "slow, slow" cinematic glide)
      smoothedScroll += (scrollTarget - smoothedScroll) * preset.lerp;

      if (scrollFill) {
        scrollFill.style.width = `${(smoothedScroll * 100).toFixed(2)}%`;
      }

      if (bgMode === "scroll" && videoReady && video.duration > 0) {
        // Gentle subtle zoom breath tied to scroll depth
        const scale = 1.03 + smoothedScroll * 0.05;
        video.style.transform = `scale(${scale.toFixed(4)})`;

        // Map smoothed scroll (0..1) across the full video duration
        const maxTime = Math.max(0.05, video.duration - 0.05);
        const targetTime = smoothedScroll * maxTime;

        // Throttle seeks slightly (~30fps max) and skip while decoder is mid-seek for zero stutter
        if (!video.seeking && now - lastSeekStamp > 28 && Math.abs(video.currentTime - targetTime) > 0.015) {
          video.currentTime = targetTime;
          lastSeekStamp = now;
        }
      } else if (bgMode === "auto") {
        video.style.transform = "scale(1.03)";
      } else if (bgMode === "canvas") {
        tick += 0.012;
        ctx.clearRect(0, 0, width, height);

        const scrollOffsetY = smoothedScroll * 120;
        const grad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.55 - scrollOffsetY * 0.25,
          30,
          width * 0.5,
          height * 0.55 - scrollOffsetY * 0.25,
          Math.max(width, height) * 0.65
        );
        grad.addColorStop(0, "rgba(221, 161, 94, 0.24)");
        grad.addColorStop(1, "rgba(18, 15, 12, 0.0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        const rippleRadius = ((tick * 42 + smoothedScroll * 240) % (Math.min(width, height) * 0.55)) + 30;
        const rippleAlpha = Math.max(0, 1 - rippleRadius / (Math.min(width, height) * 0.55)) * 0.16;
        ctx.strokeStyle = `rgba(221, 161, 94, ${rippleAlpha})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.55, rippleRadius, 0, Math.PI * 2);
        ctx.stroke();

        for (const m of motes) {
          m.y -= m.vy;
          if (m.y < -0.02) {
            m.y = 1.02;
            m.x = Math.random();
          }
          const sx = m.x * width + Math.sin(tick * 2 + m.phase) * 14;
          const sy = ((m.y * height - scrollOffsetY) % height + height) % height;
          const glowAlpha = m.alpha * (0.65 + 0.35 * Math.sin(tick * 3 + m.phase));
          ctx.fillStyle = `rgba(240, 198, 134, ${glowAlpha})`;
          ctx.beginPath();
          ctx.arc(sx, sy, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    requestAnimationFrame(animationLoop);
  }

  updateUI();
  requestAnimationFrame(animationLoop);
}

/* ---------------------------------------------------------
   3. Mobile Navigation Drawer
   --------------------------------------------------------- */
function initMobileNav() {
  const btn = document.getElementById("mobileMenuBtn");
  const links = document.getElementById("navLinks");

  btn.addEventListener("click", () => {
    const expanded = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!expanded));
    links.classList.toggle("open");
  });

  links.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      links.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---------------------------------------------------------
   4. Rotating Hero Reflections
   --------------------------------------------------------- */
function initHeroQuotes() {
  const quotes = [
    {
      text: "Peace comes from within. Do not seek it without.",
      source: "— Traditional Buddhist Reflection",
    },
    {
      text: "Drop by drop is the water pot filled. Likewise, the wise one, gathering little by little, fills themselves with good.",
      source: "— Dhammapada, Verse 122",
    },
    {
      text: "Walk as if you are kissing the Earth with your feet.",
      source: "— Thich Nhat Hanh",
    },
    {
      text: "Better than a thousand hollow words is one word that brings peace.",
      source: "— Dhammapada, Verse 100",
    },
    {
      text: "When you realize nothing is lacking, the whole world belongs to you.",
      source: "— Zen Proverb",
    },
    {
      text: "Radiate boundless love towards the entire world—above, below, and across—unhindered and free of ill will.",
      source: "— Metta Sutta",
    },
  ];

  let idx = 0;
  const quoteEl = document.getElementById("heroQuoteText");
  const sourceEl = document.getElementById("heroQuoteSource");
  const counterEl = document.getElementById("heroQuoteCounter");
  const nextBtn = document.getElementById("nextQuoteBtn");

  function showQuote(newIndex) {
    quoteEl.style.opacity = "0";
    setTimeout(() => {
      idx = newIndex % quotes.length;
      quoteEl.textContent = quotes[idx].text;
      sourceEl.textContent = quotes[idx].source;
      counterEl.textContent = `${idx + 1} / ${quotes.length}`;
      quoteEl.style.opacity = "1";
    }, 220);
  }

  nextBtn.addEventListener("click", () => showQuote(idx + 1));

  setInterval(() => showQuote(idx + 1), 11000);
}

/* ---------------------------------------------------------
   5. Four Core Pillars (Expandable Habit Cards)
   --------------------------------------------------------- */
function initPillars() {
  const pillars = [
    {
      symbol: "✿",
      pali: "Sati",
      title: "Mindfulness",
      desc: "Returning gently to the present moment without judgment, noticing breath, body, and thought as they arise.",
      habits: [
        "Take three conscious breaths before unlocking your phone each morning.",
        "Eat one meal today slowly, noticing aroma, warmth, and texture.",
        "Pause for 30 seconds between tasks to relax your shoulders and jaw.",
      ],
    },
    {
      symbol: "♡",
      pali: "Karuṇā",
      title: "Compassion",
      desc: "Meeting suffering—in yourself and in others—with warmth, patience, and the sincere wish for relief.",
      habits: [
        "Offer someone your undivided listening without planning your reply.",
        "Speak to yourself with the same kindness you would offer a tired friend.",
        "Silently wish 'May you be well' to one stranger you pass today.",
      ],
    },
    {
      symbol: "◯",
      pali: "Appicchatā",
      title: "Simplicity",
      desc: "Finding quiet abundance in needing less—clearing physical clutter, digital noise, and restless striving.",
      habits: [
        "Clear one surface in your room until only essential objects remain.",
        "Silence non-essential notifications for two uninterrupted hours.",
        "Choose gratitude for three ordinary things already in your life.",
      ],
    },
    {
      symbol: "⚖",
      pali: "Upekkhā",
      title: "Equanimity",
      desc: "Cultivating a steady, open heart that stays grounded through praise and blame, gain and loss.",
      habits: [
        "Label strong emotions softly: 'This is frustration' instead of 'I am angry.'",
        "Remember impermanence (Anicca) when facing temporary discomfort.",
        "Leave a two-second pause before replying to any stressful message.",
      ],
    },
  ];

  const grid = document.getElementById("pillarsGrid");

  pillars.forEach((p, i) => {
    const card = document.createElement("article");
    card.className = "glass-card pillar-card reveal";
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-expanded", "false");

    card.innerHTML = `
      <div class="pillar-top">
        <span class="pillar-pali">${p.pali}</span>
        <span class="pillar-symbol" aria-hidden="true">${p.symbol}</span>
      </div>
      <h3>${p.title}</h3>
      <p class="pillar-desc">${p.desc}</p>
      <span class="pillar-toggle">Explore daily habits ↓</span>
      <ul class="pillar-habits">
        ${p.habits.map((h) => `<li>${h}</li>`).join("")}
      </ul>
    `;

    const toggleCard = () => {
      const open = card.classList.toggle("open");
      card.setAttribute("aria-expanded", String(open));
      card.querySelector(".pillar-toggle").textContent = open
        ? "Hide daily habits ↑"
        : "Explore daily habits ↓";
    };

    card.addEventListener("click", toggleCard);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleCard();
      }
    });

    if (i === 0) toggleCard(); // Open first card by default as an invitation
    grid.appendChild(card);
  });
}

/* ---------------------------------------------------------
   6. Interactive Noble Eightfold Path Explorer
   --------------------------------------------------------- */
function initEightfoldPath() {
  const factors = [
    {
      num: "01",
      group: "Wisdom · Prajñā",
      name: "Right View",
      pali: "Sammā Diṭṭhi",
      essence: "Seeing life clearly—understanding impermanence, interconnection, and how our actions shape peace or suffering.",
      practice: "When something feels overwhelming today, ask gently: 'Will this still feel the same a year from now? What is the wisest next step?'",
    },
    {
      num: "02",
      group: "Wisdom · Prajñā",
      name: "Right Intention",
      pali: "Sammā Saṅkappa",
      essence: "Aligning the heart with goodwill, harmlessness, and letting go of clinging before we act.",
      practice: "Set one quiet intention each morning: 'Today I choose patience over haste, and kindness over winning.'",
    },
    {
      num: "03",
      group: "Ethical Conduct · Śīla",
      name: "Right Speech",
      pali: "Sammā Vācā",
      essence: "Speaking truthfully, kindly, and helpfully—avoiding gossip, harshness, and words spoken out of anger.",
      practice: "Before sending a message or speaking critically, pass it through three gates: Is it true? Is it kind? Is it necessary right now?",
    },
    {
      num: "04",
      group: "Ethical Conduct · Śīla",
      name: "Right Action",
      pali: "Sammā Kammanta",
      essence: "Acting with care, honesty, and respect for all living beings so our conduct leaves tranquility behind.",
      practice: "Perform one quiet act of generosity today—clean a shared space, help a colleague, or care for a plant or animal—without seeking credit.",
    },
    {
      num: "05",
      group: "Ethical Conduct · Śīla",
      name: "Right Livelihood",
      pali: "Sammā Ājīva",
      essence: "Earning our living in ways that honor integrity and avoid causing harm to people, animals, or the earth.",
      practice: "Bring sincerity and full presence to your work or studies today, viewing even ordinary tasks as service to others.",
    },
    {
      num: "06",
      group: "Mental Stillness · Samādhi",
      name: "Right Effort",
      pali: "Sammā Vāyāma",
      essence: "Applying gentle, steady energy—releasing unhelpful mental loops while nurturing calm, joyful states of mind.",
      practice: "Notice one draining habit (like doom-scrolling) and replace five minutes of it with fresh air, stretching, or quiet tea.",
    },
    {
      num: "07",
      group: "Mental Stillness · Samādhi",
      name: "Right Mindfulness",
      pali: "Sammā Sati",
      essence: "Clear, awake awareness of body, feelings, thoughts, and surroundings in the exact moment they unfold.",
      practice: "Choose one daily anchor—washing your hands or stepping through a doorway—as a bell of mindfulness to feel your breath.",
    },
    {
      num: "08",
      group: "Mental Stillness · Samādhi",
      name: "Right Concentration",
      pali: "Sammā Samādhi",
      essence: "Gathering scattered attention into unified, luminous stillness where the mind rests deeply.",
      practice: "Sit quietly for five minutes following the natural rise and fall of the breath, gently returning each time the mind wanders.",
    },
  ];

  const btnContainer = document.getElementById("pathButtons");
  const detailContainer = document.getElementById("pathDetail");
  let activeIdx = 0;

  factors.forEach((f, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "path-btn";
    btn.setAttribute("role", "tab");
    btn.innerHTML = `<span class="step-num">${f.num}</span><span class="step-name">${f.name}</span>`;
    btn.addEventListener("click", () => selectFactor(idx));
    btnContainer.appendChild(btn);
  });

  function selectFactor(idx) {
    activeIdx = (idx + factors.length) % factors.length;
    const f = factors[activeIdx];

    btnContainer.querySelectorAll(".path-btn").forEach((b, i) => {
      b.classList.toggle("active", i === activeIdx);
      b.setAttribute("aria-selected", String(i === activeIdx));
    });

    detailContainer.innerHTML = `
      <span class="path-detail-meta">${f.num} · ${f.group}</span>
      <h3>${f.name}</h3>
      <p class="path-pali-sub">${f.pali}</p>
      <p class="path-essence">${f.essence}</p>
      <div class="path-practice-box">
        <strong>Modern Daily Practice</strong>
        <span>${f.practice}</span>
      </div>
      <div class="path-nav-row">
        <button type="button" class="text-btn" id="pathPrevBtn">← Previous</button>
        <button type="button" class="text-btn" id="pathNextBtn">Next Step →</button>
      </div>
    `;

    document.getElementById("pathPrevBtn").addEventListener("click", () => selectFactor(activeIdx - 1));
    document.getElementById("pathNextBtn").addEventListener("click", () => selectFactor(activeIdx + 1));
  }

  selectFactor(0);
}

/* ---------------------------------------------------------
   7. Guided Breathing Visualizer
   --------------------------------------------------------- */
function initBreathingSanctuary() {
  const patterns = {
    calm: {
      label: "4 · 2 · 6",
      caption: "Inhale gently for 4s, rest briefly for 2s, and release slowly for 6s.",
      steps: [
        { name: "Inhale", sec: 4, scale: 1.42 },
        { name: "Rest", sec: 2, scale: 1.42 },
        { name: "Exhale", sec: 6, scale: 0.92 },
      ],
    },
    box: {
      label: "4 · 4 · 4 · 4",
      caption: "Balanced stillness: 4s inhale, 4s hold, 4s exhale, and 4s quiet pause.",
      steps: [
        { name: "Inhale", sec: 4, scale: 1.42 },
        { name: "Hold", sec: 4, scale: 1.42 },
        { name: "Exhale", sec: 4, scale: 0.92 },
        { name: "Hold", sec: 4, scale: 0.92 },
      ],
    },
    rest: {
      label: "4 · 7 · 8",
      caption: "Deep nervous-system calm: inhale 4s, hold softly 7s, long exhale 8s.",
      steps: [
        { name: "Inhale", sec: 4, scale: 1.45 },
        { name: "Hold", sec: 7, scale: 1.45 },
        { name: "Exhale", sec: 8, scale: 0.88 },
      ],
    },
  };

  let currentKey = "calm";
  let running = false;
  let stepIndex = 0;
  let secondsLeft = 0;
  let intervalId = null;

  const orb = document.getElementById("breathOrb");
  const phaseEl = document.getElementById("breathPhase");
  const countEl = document.getElementById("breathCount");
  const captionEl = document.getElementById("breathCaption");
  const toggleBtn = document.getElementById("breathToggleBtn");
  const presetBtns = document.querySelectorAll("#breathPresets .chip-btn");

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentKey = btn.dataset.pattern;
      stopBreathing();
      captionEl.textContent = patterns[currentKey].caption;
      countEl.textContent = patterns[currentKey].label;
    });
  });

  toggleBtn.addEventListener("click", () => {
    if (running) {
      stopBreathing();
    } else {
      startBreathing();
    }
  });

  function startBreathing() {
    running = true;
    stepIndex = 0;
    toggleBtn.textContent = "Pause Breathing";
    runStep();
    intervalId = setInterval(() => {
      secondsLeft--;
      if (secondsLeft <= 0) {
        stepIndex = (stepIndex + 1) % patterns[currentKey].steps.length;
        runStep();
      } else {
        countEl.textContent = `${secondsLeft}s`;
      }
    }, 1000);
  }

  function runStep() {
    const step = patterns[currentKey].steps[stepIndex];
    secondsLeft = step.sec;
    phaseEl.textContent = step.name;
    countEl.textContent = `${secondsLeft}s`;
    orb.style.transitionDuration = `${step.sec}s`;
    orb.style.transform = `scale(${step.scale})`;
  }

  function stopBreathing() {
    running = false;
    clearInterval(intervalId);
    orb.style.transitionDuration = "0.8s";
    orb.style.transform = "scale(1)";
    phaseEl.textContent = "Ready";
    countEl.textContent = patterns[currentKey].label;
    toggleBtn.textContent = "Begin Breathing";
  }
}

/* ---------------------------------------------------------
   8. Meditation Timer & Web Audio Tibetan Singing Bowl
   --------------------------------------------------------- */
let audioCtx = null;

function playSingingBowl() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  const now = audioCtx.currentTime;
  const master = audioCtx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.32, now + 0.04);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 6.5);
  master.connect(audioCtx.destination);

  // Authentic bronze bowl overtone partials with gentle beating detune
  const partials = [
    { freq: 196.0, gain: 0.55, decay: 6.2 },
    { freq: 197.4, gain: 0.30, decay: 5.8 },
    { freq: 541.0, gain: 0.22, decay: 4.5 },
    { freq: 542.8, gain: 0.14, decay: 4.1 },
    { freq: 1024.0, gain: 0.08, decay: 2.8 },
  ];

  partials.forEach((p) => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(p.freq, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(p.gain, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + p.decay + 0.1);
  });
}

function initMeditationTimer() {
  const CIRCUMFERENCE = 2 * Math.PI * 94; // 590.62
  const ring = document.getElementById("timerRing");
  const display = document.getElementById("timerDisplay");
  const status = document.getElementById("timerStatus");
  const startBtn = document.getElementById("timerStartBtn");
  const resetBtn = document.getElementById("timerResetBtn");
  const bellBtn = document.getElementById("bellBtn");
  const autoChime = document.getElementById("autoChimeCheckbox");
  const presetBtns = document.querySelectorAll("#timerPresets .chip-btn");

  ring.style.strokeDasharray = CIRCUMFERENCE;

  let totalSeconds = 5 * 60;
  let remaining = totalSeconds;
  let running = false;
  let timerId = null;

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function updateDisplay() {
    display.textContent = formatTime(remaining);
    const progress = 1 - remaining / totalSeconds;
    ring.style.strokeDashoffset = CIRCUMFERENCE * progress;
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      stopTimer();
      totalSeconds = Number(btn.dataset.minutes) * 60;
      remaining = totalSeconds;
      status.textContent = "Stillness Awaits";
      updateDisplay();
    });
  });

  startBtn.addEventListener("click", () => {
    if (running) {
      pauseTimer();
    } else {
      startTimer();
    }
  });

  resetBtn.addEventListener("click", () => {
    stopTimer();
    remaining = totalSeconds;
    status.textContent = "Stillness Awaits";
    updateDisplay();
  });

  bellBtn.addEventListener("click", () => {
    playSingingBowl();
    bellBtn.classList.add("active");
    setTimeout(() => bellBtn.classList.remove("active"), 600);
  });

  function startTimer() {
    if (remaining <= 0) remaining = totalSeconds;
    if (remaining === totalSeconds && autoChime.checked) {
      playSingingBowl();
    }
    running = true;
    startBtn.textContent = "Pause";
    status.textContent = "Sitting in Stillness";

    timerId = setInterval(() => {
      remaining--;
      updateDisplay();
      if (remaining <= 0) {
        stopTimer();
        status.textContent = "Session Complete · Namaste";
        if (autoChime.checked) playSingingBowl();
      }
    }, 1000);
  }

  function pauseTimer() {
    running = false;
    clearInterval(timerId);
    startBtn.textContent = "Resume";
    status.textContent = "Paused Gently";
  }

  function stopTimer() {
    running = false;
    clearInterval(timerId);
    startBtn.textContent = "Start Sit";
  }

  updateDisplay();
}

/* ---------------------------------------------------------
   9. Daily Mindful Rhythm (Persistent Checklist)
   --------------------------------------------------------- */
function initDailyRhythm() {
  const STORAGE_KEY = "bodhi-daily-rhythm-v1";
  const defaultHabits = [
    { id: "m1", period: "morning", text: "3 slow breaths before checking phone", done: false, custom: false },
    { id: "m2", period: "morning", text: "Drink warm water or tea in quiet presence", done: false, custom: false },
    { id: "m3", period: "morning", text: "5 minutes of mindful sitting or stretching", done: false, custom: false },
    { id: "d1", period: "midday", text: "Eat lunch without multitasking or screens", done: false, custom: false },
    { id: "d2", period: "midday", text: "Take a brief mindful walk noticing sky & air", done: false, custom: false },
    { id: "d3", period: "midday", text: "Practice kind, unhurried speech in conversations", done: false, custom: false },
    { id: "e1", period: "evening", text: "Tidy one corner of your living space", done: false, custom: false },
    { id: "e2", period: "evening", text: "Reflect on three quiet moments of gratitude", done: false, custom: false },
    { id: "e3", period: "evening", text: "Release today’s worries before sleep", done: false, custom: false },
  ];

  let habits = loadHabits();
  const columnsEl = document.getElementById("rhythmColumns");
  const statsEl = document.getElementById("rhythmStats");
  const progressFill = document.getElementById("rhythmProgressFill");
  const resetBtn = document.getElementById("resetRhythmBtn");
  const addForm = document.getElementById("addHabitForm");
  const newInput = document.getElementById("newHabitInput");
  const newPeriod = document.getElementById("newHabitPeriod");

  function loadHabits() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {}
    return structuredClone(defaultHabits);
  }

  function saveHabits() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  }

  function render() {
    const sections = [
      { key: "morning", title: "☀ Morning Awakening" },
      { key: "midday", title: "☁ Midday Grounding" },
      { key: "evening", title: "☽ Evening Unwinding" },
    ];

    columnsEl.innerHTML = "";

    sections.forEach((sec) => {
      const col = document.createElement("div");
      col.className = "rhythm-col";
      const items = habits.filter((h) => h.period === sec.key);

      col.innerHTML = `<h4>${sec.title}</h4><ul class="habit-list"></ul>`;
      const ul = col.querySelector(".habit-list");

      items.forEach((item) => {
        const li = document.createElement("li");
        li.className = `habit-item ${item.done ? "done" : ""}`;
        li.innerHTML = `
          <label class="habit-label">
            <input type="checkbox" ${item.done ? "checked" : ""} />
            <span class="habit-text"></span>
          </label>
          ${item.custom ? '<button type="button" class="habit-delete" title="Remove custom habit" aria-label="Remove habit">✕</button>' : ""}
        `;
        li.querySelector(".habit-text").textContent = item.text;

        li.querySelector("input").addEventListener("change", (e) => {
          item.done = e.target.checked;
          saveHabits();
          render();
        });

        const delBtn = li.querySelector(".habit-delete");
        if (delBtn) {
          delBtn.addEventListener("click", () => {
            habits = habits.filter((h) => h.id !== item.id);
            saveHabits();
            render();
          });
        }

        ul.appendChild(li);
      });

      columnsEl.appendChild(col);
    });

    const completed = habits.filter((h) => h.done).length;
    const pct = habits.length ? Math.round((completed / habits.length) * 100) : 0;
    statsEl.textContent = `${completed} of ${habits.length} practices completed (${pct}%)`;
    progressFill.style.width = `${pct}%`;
  }

  resetBtn.addEventListener("click", () => {
    habits.forEach((h) => (h.done = false));
    saveHabits();
    render();
  });

  addForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = newInput.value.trim();
    if (!text) return;
    habits.push({
      id: "c-" + Date.now(),
      period: newPeriod.value,
      text,
      done: false,
      custom: true,
    });
    newInput.value = "";
    saveHabits();
    render();
  });

  render();
}

/* ---------------------------------------------------------
   10. Wisdom Library & Draw a Contemplation
   --------------------------------------------------------- */
function initWisdomLibrary() {
  const teachings = [
    {
      category: "stillness",
      label: "Stillness",
      quote: "Do not dwell in the past, do not dream of the future; concentrate the mind on the present moment.",
      note: "Stillness does not require escaping your life—only ceasing to argue with the present second.",
      origin: "Inspired by the Bhaddekaratta Sutta",
    },
    {
      category: "compassion",
      label: "Compassion",
      quote: "Hatred is never appeased by hatred in this world. By non-hatred alone is hatred appeased.",
      note: "Meeting sharp energy with softness interrupts an entire cycle of reactivity.",
      origin: "Dhammapada, Verse 5",
    },
    {
      category: "letting-go",
      label: "Letting Go",
      quote: "You only lose what you cling to.",
      note: "Holding experiences with an open palm lets us cherish them deeply without fear.",
      origin: "Buddhist Contemplation",
    },
    {
      category: "presence",
      label: "Presence",
      quote: "When walking, walk. When eating, eat.",
      note: "Single-tasking turns ordinary routines into moments of quiet clarity.",
      origin: "Zen Teaching",
    },
    {
      category: "stillness",
      label: "Stillness",
      quote: "Muddy water is best cleared by leaving it alone.",
      note: "When the mind feels agitated, resting without forcing answers lets clarity settle naturally.",
      origin: "Alan Watts / Zen Reflection",
    },
    {
      category: "compassion",
      label: "Compassion",
      quote: "If your compassion does not include yourself, it is incomplete.",
      note: "Self-kindness is the steady ground from which genuine generosity flows.",
      origin: "Jack Kornfield",
    },
    {
      category: "letting-go",
      label: "Letting Go",
      quote: "All conditioned things are impermanent—when one sees this with wisdom, one turns away from suffering.",
      note: "Remembering that seasons shift helps us hold joy with gratitude and difficulty with patience.",
      origin: "Dhammapada, Verse 277",
    },
    {
      category: "presence",
      label: "Presence",
      quote: "Smile, breathe, and go slowly.",
      note: "A gentle pace is often the shortest path to both effectiveness and peace.",
      origin: "Thich Nhat Hanh",
    },
  ];

  const contemplations = [
    {
      tag: "Lotus Mind",
      quote: "“Just as a lotus flower rises out of muddy water untouched, a calm mind remains clear amidst the noise of the world.”",
      prompt: "Prompt: Notice one minor frustration today and meet it with one slow exhale before responding.",
    },
    {
      tag: "Impermanence · Anicca",
      quote: "“Clouds drift across the sky, yet the sky itself is never bruised by the storm.”",
      prompt: "Prompt: Watch your next passing worry as a cloud moving across open awareness.",
    },
    {
      tag: "Loving-Kindness · Mettā",
      quote: "“A single lamp can light a thousand others without shortening its own flame.”",
      prompt: "Prompt: Send a brief, sincere note of appreciation to someone who quietly helped you.",
    },
    {
      tag: "Beginner’s Mind",
      quote: "“In the beginner’s mind there are many possibilities; in the expert’s mind there are few.”",
      prompt: "Prompt: Look at one familiar room or street today as if seeing it for the very first time.",
    },
    {
      tag: "Enoughness",
      quote: "“Contentment is the greatest wealth.”",
      prompt: "Prompt: Name three simple comforts within arm’s reach right now and feel gratitude for them.",
    },
  ];

  const grid = document.getElementById("wisdomGrid");
  const filterBtns = document.querySelectorAll("#wisdomFilters .chip-btn");
  const drawBtn = document.getElementById("drawContemplationBtn");
  const cTag = document.getElementById("contemplationTag");
  const cQuote = document.getElementById("contemplationQuote");
  const cPrompt = document.getElementById("contemplationPrompt");

  let lastContemplation = 0;

  function renderTeachings(category) {
    grid.innerHTML = "";
    const filtered = category === "all"
      ? teachings
      : teachings.filter((t) => t.category === category);

    filtered.forEach((t) => {
      const card = document.createElement("article");
      card.className = "glass-card wisdom-card";
      card.innerHTML = `
        <span class="wisdom-tag-label">${t.label}</span>
        <blockquote>“${t.quote}”</blockquote>
        <p class="wisdom-note">${t.note}</p>
        <span class="wisdom-origin">${t.origin}</span>
      `;
      grid.appendChild(card);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderTeachings(btn.dataset.category);
    });
  });

  drawBtn.addEventListener("click", () => {
    let next;
    do {
      next = Math.floor(Math.random() * contemplations.length);
    } while (next === lastContemplation && contemplations.length > 1);
    lastContemplation = next;
    const item = contemplations[next];
    cTag.textContent = item.tag;
    cQuote.textContent = item.quote;
    cPrompt.textContent = item.prompt;
  });

  renderTeachings("all");
}

/* ---------------------------------------------------------
   11. Gentle Scroll Reveal Observer
   --------------------------------------------------------- */
function initScrollReveal() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  els.forEach((el) => io.observe(el));
}
