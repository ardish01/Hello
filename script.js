(() => {
  const STORAGE_KEY = "pastel-apology-photos-v2";

  function makeCatSvg(bg1, bg2, faceEmoji, accessoryEmoji, captionHint) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="640" height="480" fill="url(#g)"/>
      <circle cx="320" cy="215" r="105" fill="#ffffff" opacity="0.58"/>
      <text x="50%" y="44%" dominant-baseline="middle" text-anchor="middle" font-size="96">${faceEmoji}</text>
      <text x="64%" y="30%" dominant-baseline="middle" text-anchor="middle" font-size="44">${accessoryEmoji}</text>
      <text x="50%" y="78%" dominant-baseline="middle" text-anchor="middle" font-family="Georgia,serif" font-size="21" fill="#825c6c">${captionHint}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  const DEFAULT_KITTEN = "images/hitme-photo.jpg";
  const DEFAULT_HERO_CAT = "images/hero-photo.jpg";

  const DEFAULT_GALLERY = [
    {
      src: makeCatSvg("#ffe4ee", "#ffebd6", "😻", "❤️", "romantic cat memory #1"),
      caption: "my favorite human in the entire universe ❤️"
    },
    {
      src: makeCatSvg("#ffebd6", "#efe4ff", "😺", "✨", "romantic cat memory #2"),
      caption: "if happiness had a face, it would be yours"
    },
    {
      src: makeCatSvg("#efe4ff", "#ffe1ec", "😽", "🌸", "romantic cat memory #3"),
      caption: "my favorite place is next to you"
    },
    {
      src: makeCatSvg("#ffeaf2", "#ffe8d9", "🐱", "🦋", "romantic cat memory #4"),
      caption: "even ordinary days become special with you"
    },
    {
      src: makeCatSvg("#f5e6ff", "#ffe3ec", "🐾", "💕", "romantic cat memory #5"),
      caption: "a thousand memories, a million more to come"
    },
    {
      src: makeCatSvg("#ffeadb", "#ffdce8", "😹", "🤭", "romantic cat memory #6"),
      caption: "my favorite person to annoy forever 🤭"
    }
  ];

  const HIT_MESSAGES = [
    "Okay, I deserved that 😭",
    "Ouch! But I still love you 🥺",
    "I'm officially the world's biggest idiot.",
    "You can be mad, but please don't forget to smile.",
    "Still here, still sorry, still yours ❤️"
  ];

  const HAPPINESS_MESSAGES = [
    "Someone is thinking about you right now.",
    "Your smile is genuinely my favorite thing.",
    "You are loved more than you know.",
    "I hope something makes you smile today.",
    "I can't wait to make more memories with you."
  ];

  const els = {
    openingScreen: document.getElementById("opening-screen"),
    envelope: document.getElementById("envelope"),
    openSurpriseBtn: document.getElementById("open-surprise-btn"),
    mainContent: document.getElementById("main-content"),
    heroCatImg: document.getElementById("hero-cat-img"),
    kittenFrame: document.getElementById("kitten-frame"),
    kittenImg: document.getElementById("kitten-img"),
    kittenBurst: document.getElementById("kitten-burst"),
    hitsCount: document.getElementById("hits-count"),
    hitButtons: document.querySelectorAll(".hit-btn"),
    hitFeedback: document.getElementById("hit-feedback"),
    heartCards: document.querySelectorAll(".heart-card"),
    loveGallery: document.getElementById("love-gallery"),
    miniEnvelopeBtn: document.getElementById("mini-envelope-btn"),
    miniEnvelopeHint: document.getElementById("mini-envelope-hint"),
    surpriseLetter: document.getElementById("surprise-letter"),
    happinessBtn: document.getElementById("happiness-btn"),
    happinessMessage: document.getElementById("happiness-message"),
    teamYesBtn: document.getElementById("team-yes-btn"),
    teamNoBtn: document.getElementById("team-no-btn"),
    teamResponse: document.getElementById("team-response"),
    ambientCanvas: document.getElementById("ambient-canvas"),
    celebrationCanvas: document.getElementById("celebration-canvas"),
    cursorTrail: document.getElementById("cursor-trail"),
    galleryEditToggle: document.getElementById("gallery-edit-toggle"),
    photoDrawer: document.getElementById("photo-drawer"),
    drawerClose: document.getElementById("drawer-close"),
    photoEditorList: document.getElementById("photo-editor-list"),
    exportPhotosBtn: document.getElementById("export-photos-btn"),
    drawerStatus: document.getElementById("drawer-status"),
    lightbox: document.getElementById("lightbox"),
    lightboxImg: document.getElementById("lightbox-img"),
    lightboxCaption: document.getElementById("lightbox-caption"),
    lightboxClose: document.getElementById("lightbox-close"),
    lightboxPrev: document.getElementById("lightbox-prev"),
    lightboxNext: document.getElementById("lightbox-next")
  };

  function loadStoredPhotos() {
    const deployed = window.SAVED_PHOTOS;
    const base = {
      heroCat: (deployed && deployed.heroCat) || DEFAULT_HERO_CAT,
      kitten: (deployed && deployed.kitten) || DEFAULT_KITTEN,
      gallery:
        deployed && Array.isArray(deployed.gallery) && deployed.gallery.length > 0
          ? deployed.gallery.map((item) => ({ ...item }))
          : DEFAULT_GALLERY.map((item) => ({ ...item }))
    };

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved) {
        const useCustomHero = saved.heroCat && !saved.heroCat.startsWith("data:image/svg+xml");
        const useCustomKitten = saved.kitten && !saved.kitten.startsWith("data:image/svg+xml");
        const hasCustomGallery =
          Array.isArray(saved.gallery) &&
          saved.gallery.length === base.gallery.length &&
          saved.gallery.some((item) => item.src && item.src.startsWith("data:image/jpeg"));
        return {
          heroCat: useCustomHero ? saved.heroCat : base.heroCat,
          kitten: useCustomKitten ? saved.kitten : base.kitten,
          gallery: hasCustomGallery ? saved.gallery : base.gallery
        };
      }
    } catch {
      // Ignore storage errors
    }
    return base;
  }

  let photoState = loadStoredPhotos();
  let hitsTaken = 0;
  let lastHappinessIndex = -1;
  let activeLightboxIndex = 0;

  function saveStoredPhotos() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(photoState));
      els.drawerStatus.textContent = "Saved to your browser!";
    } catch {
      els.drawerStatus.textContent = "Image too large for browser storage—try a smaller photo.";
    }
  }

  // 1. Opening Screen -> Envelope Animation
  els.openSurpriseBtn.addEventListener("click", () => {
    els.openSurpriseBtn.disabled = true;
    els.envelope.classList.add("is-open");

    setTimeout(() => {
      els.openingScreen.classList.add("is-leaving");
    }, 520);

    setTimeout(() => {
      els.openingScreen.hidden = true;
      els.mainContent.hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
      observeReveals();
    }, 980);
  });

  // 2. Scroll Reveal
  function observeReveals() {
    const sections = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      sections.forEach((s) => s.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px 100px 0px" }
    );

    sections.forEach((section) => observer.observe(section));
  }

  // 3. "Go On, Hit Me" Kitten Interaction & Hero Cat
  els.heroCatImg.src = photoState.heroCat;
  els.kittenImg.src = photoState.kitten;

  let sfxCtx = null;
  function playHitSound() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      if (!sfxCtx) sfxCtx = new AudioContextClass();
      if (sfxCtx.state === "suspended") sfxCtx.resume();
      const now = sfxCtx.currentTime;

      const osc = sfxCtx.createOscillator();
      const gain = sfxCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340 + Math.random() * 80, now);
      osc.frequency.exponentialRampToValueAtTime(125, now + 0.11);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    } catch {
      // Ignore audio errors if blocked
    }
  }

  const KITTEN_SPARKS = ["💥", "💢", "💫", "✋", "💔", "❤️", "🥺"];

  function spawnKittenSparks() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < 7; i += 1) {
      const spark = document.createElement("span");
      spark.className = "kitten-spark";
      spark.textContent = KITTEN_SPARKS[Math.floor(Math.random() * KITTEN_SPARKS.length)];
      const angle = (Math.PI * 2 * i) / 7 + (Math.random() - 0.5) * 0.5;
      const dist = 36 + Math.random() * 44;
      spark.style.setProperty("--tx", `${Math.round(Math.cos(angle) * dist)}px`);
      spark.style.setProperty("--ty", `${Math.round(Math.sin(angle) * dist)}px`);
      spark.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 60)}deg`);
      els.kittenBurst.appendChild(spark);
      setTimeout(() => spark.remove(), 660);
    }
  }

  function triggerKittenHit(originX, originY) {
    hitsTaken += 1;
    els.hitsCount.textContent = String(hitsTaken);

    els.kittenFrame.classList.remove("is-hit");
    void els.kittenFrame.offsetWidth;
    els.kittenFrame.classList.add("is-hit");

    if (hitsTaken >= 10) {
      els.hitFeedback.textContent =
        "Okay okay, I surrender! Can I have a hug now? 🥺❤️";
    } else {
      els.hitFeedback.textContent =
        HIT_MESSAGES[(hitsTaken - 1) % HIT_MESSAGES.length];
    }

    playHitSound();
    spawnKittenSparks();
    launchHeartBurst(12, originX, originY);
  }

  els.kittenFrame.addEventListener("click", (event) => {
    const rect = els.kittenFrame.getBoundingClientRect();
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;
    triggerKittenHit(x, y);
  });

  els.hitButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const rect = btn.getBoundingClientRect();
      triggerKittenHit(rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
  });

  // 4. Interactive Heart Cards
  els.heartCards.forEach((card) => {
    card.addEventListener("click", () => {
      const flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", String(flipped));
    });
  });

  // 5. Scrapbook Memory Gallery & Lightbox
  function renderGallery() {
    els.loveGallery.innerHTML = "";
    photoState.gallery.forEach((photo, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "gallery-card";
      card.setAttribute("aria-label", `Open memory: ${photo.caption}`);

      const frame = document.createElement("div");
      frame.className = "gallery-frame";

      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption;
      frame.appendChild(img);

      const caption = document.createElement("p");
      caption.className = "gallery-caption";
      caption.textContent = photo.caption;

      card.append(frame, caption);
      card.addEventListener("click", () => openLightbox(index));
      els.loveGallery.appendChild(card);
    });
  }

  function resizeImage(file, maxDim = 900) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderPhotoEditor() {
    els.photoEditorList.innerHTML = "";

    const heroItem = document.createElement("div");
    heroItem.className = "photo-editor-item";
    const heroTitle = document.createElement("span");
    heroTitle.textContent = "Top Hero Cat Image";
    const heroFile = document.createElement("input");
    heroFile.type = "file";
    heroFile.accept = "image/*";
    heroFile.addEventListener("change", async () => {
      const file = heroFile.files && heroFile.files[0];
      if (!file) return;
      try {
        photoState.heroCat = await resizeImage(file, 600);
        els.heroCatImg.src = photoState.heroCat;
        saveStoredPhotos();
      } catch {
        els.drawerStatus.textContent = "Could not load hero image.";
      }
    });
    heroItem.append(heroTitle, heroFile);
    els.photoEditorList.appendChild(heroItem);

    const kittenItem = document.createElement("div");
    kittenItem.className = "photo-editor-item";
    const kittenTitle = document.createElement("span");
    kittenTitle.textContent = "Crying Kitten Image";
    const kittenFile = document.createElement("input");
    kittenFile.type = "file";
    kittenFile.accept = "image/*";
    kittenFile.addEventListener("change", async () => {
      const file = kittenFile.files && kittenFile.files[0];
      if (!file) return;
      try {
        photoState.kitten = await resizeImage(file, 600);
        els.kittenImg.src = photoState.kitten;
        saveStoredPhotos();
      } catch {
        els.drawerStatus.textContent = "Could not load kitten image.";
      }
    });
    kittenItem.append(kittenTitle, kittenFile);
    els.photoEditorList.appendChild(kittenItem);

    photoState.gallery.forEach((photo, index) => {
      const item = document.createElement("div");
      item.className = "photo-editor-item";

      const title = document.createElement("span");
      title.textContent = `Memory ${index + 1}`;

      const captionInput = document.createElement("input");
      captionInput.type = "text";
      captionInput.value = photo.caption;
      captionInput.placeholder = "Caption";
      captionInput.addEventListener("input", () => {
        photoState.gallery[index].caption = captionInput.value;
        renderGallery();
        saveStoredPhotos();
      });

      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "image/*";
      fileInput.addEventListener("change", async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        try {
          photoState.gallery[index].src = await resizeImage(file);
          renderGallery();
          saveStoredPhotos();
        } catch {
          els.drawerStatus.textContent = "Could not load that image.";
        }
      });

      item.append(title, captionInput, fileInput);
      els.photoEditorList.appendChild(item);
    });
  }

  function openLightbox(index) {
    const photos = photoState.gallery;
    activeLightboxIndex = (index + photos.length) % photos.length;
    const photo = photos[activeLightboxIndex];
    els.lightboxImg.src = photo.src;
    els.lightboxImg.alt = photo.caption;
    els.lightboxCaption.textContent = photo.caption;
    els.lightbox.hidden = false;
  }

  function closeLightbox() {
    els.lightbox.hidden = true;
  }

  els.lightboxClose.addEventListener("click", closeLightbox);
  els.lightboxPrev.addEventListener("click", () => openLightbox(activeLightboxIndex - 1));
  els.lightboxNext.addEventListener("click", () => openLightbox(activeLightboxIndex + 1));
  els.lightbox.addEventListener("click", (e) => {
    if (e.target === els.lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (els.lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(activeLightboxIndex - 1);
    if (e.key === "ArrowRight") openLightbox(activeLightboxIndex + 1);
  });

  els.galleryEditToggle.addEventListener("click", () => {
    els.photoDrawer.hidden = !els.photoDrawer.hidden;
  });
  els.drawerClose.addEventListener("click", () => {
    els.photoDrawer.hidden = true;
  });

  els.exportPhotosBtn.addEventListener("click", () => {
    const content = `// Permanent photos for deployment\nwindow.SAVED_PHOTOS = ${JSON.stringify(photoState, null, 2)};\n`;
    const blob = new Blob([content], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "photos.js";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    els.drawerStatus.textContent = "Downloaded photos.js! Replace photos.js in your folder before deploying.";
  });

  // 6. "psst... one more thing" Mini Envelope Surprise
  els.miniEnvelopeBtn.addEventListener("click", () => {
    const isOpen = els.miniEnvelopeBtn.classList.toggle("is-open");
    els.miniEnvelopeBtn.setAttribute("aria-expanded", String(isOpen));
    els.surpriseLetter.hidden = !isOpen;
    els.miniEnvelopeHint.textContent = isOpen ? "Tap to close" : "Tap the envelope to open";
    if (isOpen) {
      launchHeartBurst(22, window.innerWidth / 2, window.innerHeight * 0.55);
    }
  });

  // 7. Reasons to Smile
  els.happinessBtn.addEventListener("click", () => {
    let nextIndex = Math.floor(Math.random() * HAPPINESS_MESSAGES.length);
    if (nextIndex === lastHappinessIndex) {
      nextIndex = (nextIndex + 1) % HAPPINESS_MESSAGES.length;
    }
    lastHappinessIndex = nextIndex;
    els.happinessMessage.style.opacity = "0";
    setTimeout(() => {
      els.happinessMessage.textContent = HAPPINESS_MESSAGES[nextIndex];
      els.happinessMessage.style.opacity = "1";
    }, 180);
  });

  // 9. Final "Are we still a team?" Section
  els.teamYesBtn.addEventListener("click", () => {
    els.teamResponse.hidden = false;
    els.teamResponse.textContent =
      "BEST DAY EVER! Sending you the biggest virtual hug! 🫂❤️";
    launchFullScreenHearts();
  });

  let currentOffsetX = 0;
  let currentOffsetY = 0;

  function dodgeTeamNoButton() {
    const btn = els.teamNoBtn;
    const card = btn.closest(".team-card");
    const yesBtn = els.teamYesBtn;

    const pad = 16;
    const minX = pad;
    const maxX = Math.max(minX, card.clientWidth - btn.offsetWidth - pad);
    const minY = pad;
    const maxY = Math.max(minY, card.clientHeight - btn.offsetHeight - pad);

    const curX = btn.offsetLeft + currentOffsetX;
    const curY = btn.offsetTop + currentOffsetY;

    let targetX = minX;
    let targetY = minY;

    for (let attempt = 0; attempt < 24; attempt += 1) {
      const candidateX = minX + Math.random() * (maxX - minX);
      const candidateY = minY + Math.random() * (maxY - minY);

      const overlapsYes =
        candidateX < yesBtn.offsetLeft + yesBtn.offsetWidth + 14 &&
        candidateX + btn.offsetWidth > yesBtn.offsetLeft - 14 &&
        candidateY < yesBtn.offsetTop + yesBtn.offsetHeight + 14 &&
        candidateY + btn.offsetHeight > yesBtn.offsetTop - 14;

      const tooCloseToCurrent =
        Math.hypot(candidateX - curX, candidateY - curY) < 60;

      targetX = candidateX;
      targetY = candidateY;
      if (!overlapsYes && !tooCloseToCurrent) break;
    }

    currentOffsetX = targetX - btn.offsetLeft;
    currentOffsetY = targetY - btn.offsetTop;

    btn.classList.remove("is-shaking");
    void btn.offsetWidth;
    btn.classList.add("is-shaking");
    btn.style.transform = `translate(${Math.round(currentOffsetX)}px, ${Math.round(currentOffsetY)}px)`;
  }

  // Dodge when cursor approaches inside the team card
  const teamSection = document.getElementById("team-section");
  let lastProximityDodge = 0;
  teamSection.addEventListener("mousemove", (e) => {
    const now = Date.now();
    if (now - lastProximityDodge < 140) return;
    const rect = els.teamNoBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const distX = Math.max(0, Math.abs(e.clientX - cx) - rect.width / 2);
    const distY = Math.max(0, Math.abs(e.clientY - cy) - rect.height / 2);
    if (Math.hypot(distX, distY) < 38) {
      lastProximityDodge = now;
      dodgeTeamNoButton();
    }
  });

  els.teamNoBtn.addEventListener("mouseenter", dodgeTeamNoButton);
  els.teamNoBtn.addEventListener("focus", () => {
    els.teamNoBtn.blur();
    dodgeTeamNoButton();
  });

  ["touchstart", "pointerdown", "mousedown", "click"].forEach((evtName) => {
    els.teamNoBtn.addEventListener(
      evtName,
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        dodgeTeamNoButton();
      },
      { passive: false }
    );
  });

  // 10. Heart Burst & Full-Screen Floating Heart Animations
  function drawHeartShape(ctx, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.35);
    ctx.bezierCurveTo(-size * 0.65, -size * 0.2, -size * 0.9, size * 0.45, 0, size);
    ctx.bezierCurveTo(size * 0.9, size * 0.45, size * 0.65, -size * 0.2, 0, size * 0.35);
    ctx.fill();
  }

  function launchHeartBurst(count, originX, originY) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = els.celebrationCanvas;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#ff6b93", "#d94874", "#ff9ebb", "#ffb88c", "#c69eff"];
    const hearts = Array.from({ length: count }, () => ({
      x: originX,
      y: originY,
      size: 6 + Math.random() * 7,
      vx: (Math.random() - 0.5) * 7,
      vy: -3.5 - Math.random() * 6,
      gravity: 0.14,
      rot: (Math.random() - 0.5) * 0.7,
      alpha: 1,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      hearts.forEach((h) => {
        h.x += h.vx;
        h.y += h.vy;
        h.vy += h.gravity;
        h.alpha -= 0.015;
        if (h.alpha > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = h.alpha;
          ctx.translate(h.x, h.y);
          ctx.rotate(h.rot);
          drawHeartShape(ctx, h.size, h.color);
          ctx.restore();
        }
      });

      if (alive) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    requestAnimationFrame(frame);
  }

  function launchFullScreenHearts() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = els.celebrationCanvas;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#ff6b93", "#d94874", "#ff9ebb", "#ff8fab", "#c69eff"];
    const hearts = Array.from({ length: 65 }, () => ({
      x: Math.random() * canvas.width,
      y: canvas.height + 20 + Math.random() * 200,
      size: 8 + Math.random() * 10,
      vy: -(2.4 + Math.random() * 3.4),
      vx: (Math.random() - 0.5) * 1.6,
      rot: (Math.random() - 0.5) * 0.5,
      alpha: 0.9,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      hearts.forEach((h) => {
        h.x += h.vx;
        h.y += h.vy;
        if (h.y < canvas.height * 0.25) {
          h.alpha -= 0.015;
        }
        if (h.y > -40 && h.alpha > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, h.alpha);
          ctx.translate(h.x, h.y);
          ctx.rotate(h.rot);
          drawHeartShape(ctx, h.size, h.color);
          ctx.restore();
        }
      });

      if (alive) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    requestAnimationFrame(frame);
  }

  // 11. Ambient Floating Hearts, Flowers, Butterflies & Sparkles
  function startAmbientParticles() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = els.ambientCanvas;
    const ctx = canvas.getContext("2d");
    let width = window.innerWidth;
    let height = window.innerHeight;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    const symbols = ["♥", "🌸", "🦋", "✨", "🌷", "☁️"];
    const colors = ["#ff6b93", "#e0527d", "#f59e0b", "#c084fc", "#fb7185"];

    function createParticle(randomY) {
      const symbol = symbols[Math.floor(Math.random() * symbols.length)];
      return {
        symbol,
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -24,
        size: 11 + Math.random() * 8,
        vy: 0.4 + Math.random() * 0.65,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.012 + Math.random() * 0.016,
        rot: (Math.random() - 0.5) * 0.4,
        alpha: 0.32 + Math.random() * 0.35,
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    }

    const particles = Array.from({ length: 28 }, () => createParticle(true));

    function tick() {
      ctx.clearRect(0, 0, width, height);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.swayPhase += p.swaySpeed;
        p.x += Math.sin(p.swayPhase) * 0.42;
        p.y += p.vy;

        if (p.y > height + 24) {
          particles[i] = createParticle(false);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.font = `${p.size}px sans-serif`;
        ctx.fillText(p.symbol, 0, 0);
        ctx.restore();
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  // 12. Desktop Heart Cursor Trail
  if (
    window.matchMedia("(pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    let lastTrailTime = 0;
    document.addEventListener("mousemove", (e) => {
      const now = Date.now();
      if (now - lastTrailTime < 90) return;
      lastTrailTime = now;

      const heart = document.createElement("span");
      heart.className = "cursor-heart";
      heart.textContent = "♥";
      heart.style.left = `${e.clientX}px`;
      heart.style.top = `${e.clientY}px`;
      els.cursorTrail.appendChild(heart);
      setTimeout(() => heart.remove(), 900);
    });
  }

  // Init
  renderGallery();
  renderPhotoEditor();
  startAmbientParticles();
})();
