/**
 * JAGMAAN Portfolio — Interactive Controller
 * Clean, zero-dependency ES6+ supporting both file:// preview and static hosting.
 */
(function () {
  "use strict";

  const CFG = window.JAGMAAN_CONFIG || {};
  const DATA = window.JAGMAAN_DATA || { projects: [], industryHighlights: {}, automationScenarios: {} };

  const assetUrl = (filename) => {
    const base = CFG.useLocalAssets ? CFG.localAssetBase : CFG.generatedAssetBase;
    return `${base}/${filename}`;
  };

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  // =========================================================================
  // 1. Toast Helper
  // =========================================================================
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  // =========================================================================
  // 2. Inject Configured Assets, Email, WhatsApp & Socials
  // =========================================================================
  function initConfigBindings() {
    const heroCube = document.getElementById("heroCubeImg");
    if (heroCube) {
      heroCube.src = assetUrl("futuristic_smoked_glass_tech_render_1798432196387.jpg");
    }

    const displayEmail = document.getElementById("displayEmail");
    if (displayEmail && CFG.email) displayEmail.textContent = CFG.email;

    const displayWa = document.getElementById("displayWhatsapp");
    if (displayWa && CFG.whatsappDisplay) displayWa.textContent = CFG.whatsappDisplay;

    const directWa = document.getElementById("directWhatsappLink");
    if (directWa && CFG.whatsappNumber) {
      const msg = encodeURIComponent("Hi Jagmaan! I'd like to discuss a website or AI automation project for my business.");
      directWa.href = `https://wa.me/${CFG.whatsappNumber}?text=${msg}`;
    }

    const socialMap = {
      socialGithub: CFG.socials && CFG.socials.github,
      socialLinkedin: CFG.socials && CFG.socials.linkedin,
      socialInstagram: CFG.socials && CFG.socials.instagram,
      socialX: CFG.socials && CFG.socials.x
    };
    Object.entries(socialMap).forEach(([id, url]) => {
      const el = document.getElementById(id);
      if (el && url) el.href = url;
    });

    const copyBtn = document.getElementById("copyEmailBtn");
    if (copyBtn && CFG.email) {
      copyBtn.addEventListener("click", async () => {
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(CFG.email);
          } else {
            const temp = document.createElement("textarea");
            temp.value = CFG.email;
            temp.style.position = "fixed";
            temp.style.opacity = "0";
            document.body.appendChild(temp);
            temp.select();
            document.execCommand("copy");
            document.body.removeChild(temp);
          }
          copyBtn.textContent = "Copied!";
          showToast(`Email copied: ${CFG.email}`);
          setTimeout(() => (copyBtn.textContent = "Copy"), 1800);
        } catch (err) {
          showToast(`Copy manually: ${CFG.email}`);
        }
      });
    }
  }

  // =========================================================================
  // 3. Ambient Constellation Canvas Background
  // =========================================================================
  function initAmbientCanvas() {
    const canvas = document.getElementById("ambientCanvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    const pointer = { x: null, y: null };
    const palette = ["rgba(240,181,43,", "rgba(216,155,20,", "rgba(23,22,20,"];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(Math.max(Math.floor((width * height) / 28000), 26), 62);
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.8 + 0.8,
        c: palette[Math.floor(Math.random() * palette.length)]
      }));
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `${p.c}0.75)`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(23, 22, 20, ${(1 - dist / 135) * 0.08})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        if (pointer.x !== null && pointer.y !== null) {
          const distP = Math.hypot(p.x - pointer.x, p.y - pointer.y);
          if (distP < 160) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(240, 181, 43, ${(1 - distP / 160) * 0.34})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }, { passive: true });
    window.addEventListener("pointerleave", () => {
      pointer.x = null;
      pointer.y = null;
    });

    resize();
    tick();
  }

  // =========================================================================
  // 4. Navbar, Active Section ScrollSpy & Animated Mobile Drawer
  // =========================================================================
  function initNavigation() {
    const navbar = document.getElementById("navbar");
    const hamburger = document.getElementById("hamburgerBtn");
    const drawer = document.getElementById("mobileDrawer");
    const allNavLinks = document.querySelectorAll(".nav-link, .mobile-link");
    const sections = Array.from(document.querySelectorAll("main section[id]"));

    function onScroll() {
      if (navbar) {
        navbar.classList.toggle("scrolled", window.scrollY > 24);
      }

      const scrollPos = window.scrollY + 180;
      let currentId = "home";
      for (const sec of sections) {
        if (sec.offsetTop <= scrollPos) {
          currentId = sec.id;
        }
      }

      allNavLinks.forEach((link) => {
        const href = link.getAttribute("href");
        link.classList.toggle("active", href === `#${currentId}`);
      });
    }

    function setMenuOpen(open) {
      if (!hamburger || !drawer) return;
      hamburger.classList.toggle("open", open);
      hamburger.setAttribute("aria-expanded", String(open));
      drawer.classList.toggle("open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      document.body.classList.toggle("menu-open", open);
    }

    if (hamburger) {
      hamburger.addEventListener("click", () => {
        setMenuOpen(!drawer.classList.contains("open"));
      });
    }

    if (drawer) {
      drawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMenuOpen(false));
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer && drawer.classList.contains("open")) {
        setMenuOpen(false);
      }
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // =========================================================================
  // 5. Hero 3D Workspace Parallax & Card Spotlight Hover
  // =========================================================================
  function initInteractions() {
    const heroVisual = document.getElementById("heroVisual");
    const stage = document.getElementById("workspaceStage");
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (heroVisual && stage && !prefersReduced) {
      const studioCard = document.getElementById("studioKeycard");
      heroVisual.addEventListener("pointermove", (e) => {
        const rect = heroVisual.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        stage.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 10}deg)`;
        if (studioCard) {
          const cr = studioCard.getBoundingClientRect();
          studioCard.style.setProperty("--mx", `${((e.clientX - cr.left) / cr.width) * 100}%`);
          studioCard.style.setProperty("--my", `${((e.clientY - cr.top) / cr.height) * 100}%`);
        }
      });
      heroVisual.addEventListener("pointerleave", () => {
        stage.style.transform = "rotateY(0deg) rotateX(0deg)";
      });
    }

    // Spotlight radial hover tracking on glass cards
    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".spotlight-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
      card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    }, { passive: true });

    // Scroll reveal observer
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !prefersReduced) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      );
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("in-view"));
    }
  }

  // =========================================================================
  // 6. Services Business-Type Switcher & Pre-fill Helper
  // =========================================================================
  function prefillContact({ service, message }) {
    const serviceEl = document.getElementById("inputService");
    const msgEl = document.getElementById("inputMessage");
    const formEl = document.getElementById("contactForm");
    const successEl = document.getElementById("formSuccess");

    if (formEl && successEl) {
      formEl.style.display = "block";
      successEl.classList.remove("visible");
    }

    if (service && serviceEl) {
      serviceEl.value = service;
    }
    if (message && msgEl) {
      msgEl.value = message;
    }

    const contactSec = document.getElementById("contact");
    if (contactSec) {
      contactSec.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        const nameEl = document.getElementById("inputName");
        if (nameEl) nameEl.focus({ preventScroll: true });
      }, 650);
    }
  }

  function initServices() {
    const switcherBtns = document.querySelectorAll("[data-industry]");
    const noteEl = document.getElementById("industryNote");
    const serviceCards = document.querySelectorAll(".service-card");

    switcherBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-industry");
        const info = DATA.industryHighlights[key];
        if (!info) return;

        switcherBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });

        if (noteEl) noteEl.textContent = info.note;

        serviceCards.forEach((card) => {
          const sid = card.getAttribute("data-service-id");
          const matched = info.highlightServices.includes(sid);
          card.classList.toggle("highlighted", key !== "all" && matched);
          card.classList.toggle("dimmed", key !== "all" && !matched);
        });
      });
    });

    document.querySelectorAll("[data-prefill-service]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const svc = btn.getAttribute("data-prefill-service");
        prefillContact({
          service: svc,
          message: `Hi Jagmaan, I'm interested in ${svc} for my business. Could we discuss timeline and features?`
        });
      });
    });
  }

  // =========================================================================
  // 7. Projects Showcase Grid, Category Filter & Case Study Modal
  // =========================================================================
  let activeProjectForModal = null;

  function renderProjects() {
    const grid = document.getElementById("projectsGrid");
    if (!grid) return;

    grid.innerHTML = DATA.projects
      .map(
        (proj, idx) => `
      <article class="glass-card spotlight-card project-card reveal delay-${(idx % 3) + 1}" data-category="${escapeHtml(proj.category)}">
        <div class="project-preview">
          <div class="project-preview-chrome">
            <div class="preview-dots" aria-hidden="true"><span></span><span></span><span></span></div>
            <span class="project-badge">${escapeHtml(proj.badge)}</span>
          </div>
          <img
            class="project-img"
            src="${escapeHtml(assetUrl(proj.image))}"
            alt="${escapeHtml(proj.title)} — ${escapeHtml(proj.typeTag)} preview"
            loading="lazy"
          />
        </div>
        <div class="project-body">
          <div class="project-meta-row">
            <span class="project-category">${escapeHtml(proj.typeTag)}</span>
          </div>
          <h3>${escapeHtml(proj.title)}</h3>
          <p>${escapeHtml(proj.shortDesc)}</p>
          <div class="project-tags">
            ${proj.stack
              .slice(0, 4)
              .map((tag) => `<span class="project-tag">${escapeHtml(tag)}</span>`)
              .join("")}
          </div>
          <div class="project-footer">
            <button type="button" class="open-case-btn" data-open-project="${escapeHtml(proj.id)}">
              <span>View Case Details</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      </article>`
      )
      .join("");

    // Observe newly inserted reveal cards
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      grid.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    } else {
      grid.querySelectorAll(".reveal").forEach((el) => el.classList.add("in-view"));
    }

    grid.querySelectorAll("[data-open-project]").forEach((btn) => {
      btn.addEventListener("click", () => openProjectModal(btn.getAttribute("data-open-project")));
    });
  }

  function initProjectFilters() {
    const filterBtns = document.querySelectorAll("[data-project-filter]");
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-project-filter");
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });

        document.querySelectorAll(".project-card").forEach((card) => {
          const match = filter === "all" || card.getAttribute("data-category") === filter;
          card.classList.toggle("hidden", !match);
          if (match) card.classList.add("in-view");
        });
      });
    });
  }

  function openProjectModal(projectId) {
    const proj = DATA.projects.find((p) => p.id === projectId);
    const modal = document.getElementById("projectModal");
    if (!proj || !modal) return;
    activeProjectForModal = proj;

    document.getElementById("modalImg").src = assetUrl(proj.image);
    document.getElementById("modalImg").alt = `${proj.title} showcase preview`;
    document.getElementById("modalCategory").textContent = `${proj.categoryLabel} • ${proj.typeTag}`;
    document.getElementById("modalTitle").textContent = proj.title;
    document.getElementById("modalSummary").textContent = proj.summary;
    document.getElementById("modalWorkflow").textContent = proj.workflowPreview;
    document.getElementById("modalDeliverable").textContent = proj.deliverable;

    document.getElementById("modalFeatures").innerHTML = proj.features
      .map(
        (feat) => `
      <li>
        <span class="check-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12" /></svg></span>
        <span>${escapeHtml(feat)}</span>
      </li>`
      )
      .join("");

    document.getElementById("modalStack").innerHTML = proj.stack
      .map((s) => `<span class="tech-pill">${escapeHtml(s)}</span>`)
      .join("");

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    document.getElementById("modalCloseBtn").focus();
  }

  function closeProjectModal() {
    const modal = document.getElementById("projectModal");
    if (!modal || !modal.classList.contains("open")) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  function initModalEvents() {
    const modal = document.getElementById("projectModal");
    const closeBtn = document.getElementById("modalCloseBtn");
    const inquireBtn = document.getElementById("modalInquireBtn");

    if (closeBtn) closeBtn.addEventListener("click", closeProjectModal);
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeProjectModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeProjectModal();
    });
    if (inquireBtn) {
      inquireBtn.addEventListener("click", () => {
        const proj = activeProjectForModal;
        closeProjectModal();
        if (proj) {
          const svcMap = {
            websites: "Website Development",
            ai: "AI Agent Automation",
            full: "Complete Business Automation"
          };
          prefillContact({
            service: svcMap[proj.category] || "Complete Business Automation",
            message: `Hi Jagmaan, I really liked the "${proj.title}" concept (${proj.typeTag}) and want something similar for my business.`
          });
        }
      });
    }
  }

  // =========================================================================
  // 8. AI Automation Interactive Lab
  // =========================================================================
  const nodeIcons = [
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>'
  ];

  let currentScenarioKey = "restaurant";
  let simTimers = [];
  let rowCount = 2;

  function clearSimTimers() {
    simTimers.forEach((id) => clearTimeout(id));
    simTimers = [];
  }

  function appendChatBubble(sender, text, time) {
    const box = document.getElementById("chatMessages");
    if (!box) return;
    const div = document.createElement("div");
    div.className = `chat-bubble ${sender}`;
    div.innerHTML = `${escapeHtml(text)}<span class="chat-time">${escapeHtml(time)}</span>`;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function renderScenario(key) {
    const sc = DATA.automationScenarios[key];
    if (!sc) return;
    clearSimTimers();
    currentScenarioKey = key;

    // Update active tab buttons
    document.querySelectorAll("[data-scenario]").forEach((b) => {
      const active = b.getAttribute("data-scenario") === key;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });

    // Pipeline nodes
    const pipe = document.getElementById("pipelineWrap");
    if (pipe) {
      pipe.innerHTML = sc.nodes
        .map(
          (n, idx) => `
        <div class="pipeline-node" data-step-idx="${idx}">
          <span class="node-step">STEP 0${idx + 1}</span>
          <div class="node-icon" aria-hidden="true">${nodeIcons[idx]}</div>
          <h4>${escapeHtml(n.title)}</h4>
          <p>${escapeHtml(n.sub)}</p>
        </div>`
        )
        .join("");
    }

    // Header labels
    document.getElementById("chatBizName").textContent = sc.businessName;
    document.getElementById("chatChannelLabel").textContent = sc.channelLabel;
    document.getElementById("sheetNameLabel").textContent = sc.sheetName;

    // Seed initial preview conversation (first 2 messages)
    const chatBox = document.getElementById("chatMessages");
    chatBox.innerHTML = "";
    appendChatBubble(sc.conversation[0].sender, sc.conversation[0].text, sc.conversation[0].time);
    appendChatBubble(sc.conversation[1].sender, sc.conversation[1].text, sc.conversation[1].time);

    // Quick prompt chips
    const qp = document.getElementById("quickPrompts");
    qp.innerHTML = sc.quickPrompts
      .map((p) => `<button type="button" class="quick-chip" data-quick-msg="${escapeHtml(p)}">${escapeHtml(p)}</button>`)
      .join("");
    qp.querySelectorAll("[data-quick-msg]").forEach((chip) => {
      chip.addEventListener("click", () => handleUserDemoMessage(chip.getAttribute("data-quick-msg")));
    });

    // Google Sheets Preview
    document.getElementById("sheetHead").innerHTML =
      "<tr>" + sc.columns.map((col) => `<th>${escapeHtml(col)}</th>`).join("") + "</tr>";

    rowCount = sc.existingRows.length;
    document.getElementById("sheetBody").innerHTML = sc.existingRows
      .map(
        (r) => `
      <tr>
        <td>${escapeHtml(r[0])}</td>
        <td>${escapeHtml(r[1])}</td>
        <td>${escapeHtml(r[2])}</td>
        <td><span class="status-tag ${r[3] === "Follow-up" || r[3] === "Ready" ? "alt" : ""}">${escapeHtml(r[3])}</span></td>
      </tr>`
      )
      .join("");

    document.getElementById("syncStatusText").innerHTML =
      `Click <strong>Run Simulation</strong> to watch a new record sync live.`;
    document.getElementById("syncCount").textContent = `${rowCount} rows`;
  }

  function runSimulation() {
    const sc = DATA.automationScenarios[currentScenarioKey];
    if (!sc) return;
    clearSimTimers();

    const nodes = Array.from(document.querySelectorAll("#pipelineWrap .pipeline-node"));
    nodes.forEach((n) => n.classList.remove("active", "completed"));

    const chatBox = document.getElementById("chatMessages");
    chatBox.innerHTML = "";
    const statusEl = document.getElementById("syncStatusText");
    const tbody = document.getElementById("sheetBody");

    // Remove previous simulated row if re-running
    const existingSim = tbody.querySelector("tr.sim-inserted");
    if (existingSim) existingSim.remove();
    rowCount = sc.existingRows.length;
    document.getElementById("syncCount").textContent = `${rowCount} rows`;

    statusEl.innerHTML = `Running <strong>${escapeHtml(sc.label)}</strong> workflow...`;

    // Step 0: Message received
    nodes[0].classList.add("active");
    appendChatBubble(sc.conversation[0].sender, sc.conversation[0].text, sc.conversation[0].time);

    simTimers.push(setTimeout(() => {
      nodes[0].classList.replace("active", "completed");
      nodes[1].classList.add("active");
      appendChatBubble(sc.conversation[1].sender, sc.conversation[1].text, sc.conversation[1].time);
    }, 650));

    simTimers.push(setTimeout(() => {
      nodes[1].classList.replace("active", "completed");
      nodes[2].classList.add("active");
      appendChatBubble(sc.conversation[2].sender, sc.conversation[2].text, sc.conversation[2].time);
    }, 1450));

    simTimers.push(setTimeout(() => {
      nodes[2].classList.replace("active", "completed");
      nodes[3].classList.add("active");

      const tr = document.createElement("tr");
      tr.className = "new-row-anim sim-inserted";
      tr.innerHTML = `
        <td>${escapeHtml(sc.newRow[0])}</td>
        <td>${escapeHtml(sc.newRow[1])}</td>
        <td>${escapeHtml(sc.newRow[2])}</td>
        <td><span class="status-tag">${escapeHtml(sc.newRow[3])}</span></td>
      `;
      tbody.prepend(tr);
      rowCount += 1;
      document.getElementById("syncCount").textContent = `${rowCount} rows`;
      statusEl.innerHTML = `Synced <strong>${escapeHtml(sc.newRow[1])}</strong> to ${escapeHtml(sc.sheetName)}!`;
    }, 2250));

    simTimers.push(setTimeout(() => {
      nodes[3].classList.replace("active", "completed");
      nodes[4].classList.add("active");
      appendChatBubble(sc.conversation[3].sender, sc.conversation[3].text, sc.conversation[3].time);
    }, 3050));

    simTimers.push(setTimeout(() => {
      nodes[4].classList.replace("active", "completed");
      statusEl.innerHTML = `Complete — <strong>Instant confirmation sent</strong> &amp; data logged.`;
    }, 3750));
  }

  function handleUserDemoMessage(rawText) {
    const text = (rawText || "").trim();
    if (!text) return;
    const sc = DATA.automationScenarios[currentScenarioKey];
    if (!sc) return;

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    appendChatBubble("user", text, timeStr);

    const lower = text.toLowerCase();
    let reply = sc.autoReplies.default;
    Object.keys(sc.autoReplies).forEach((k) => {
      if (k !== "default" && lower.includes(k)) {
        reply = sc.autoReplies[k];
      }
    });

    // Pulse node 2 (AI Agent) -> 4 (Sheet) briefly
    const nodes = document.querySelectorAll("#pipelineWrap .pipeline-node");
    if (nodes[1]) nodes[1].classList.add("active");

    simTimers.push(setTimeout(() => {
      appendChatBubble("agent", reply, timeStr);
      if (nodes[1]) nodes[1].classList.remove("active");

      const tbody = document.getElementById("sheetBody");
      if (tbody) {
        const shortSnippet = text.length > 22 ? text.slice(0, 22) + "…" : text;
        const tr = document.createElement("tr");
        tr.className = "new-row-anim";
        tr.innerHTML = `
          <td>${escapeHtml(timeStr)}</td>
          <td>Live Visitor</td>
          <td>${escapeHtml(shortSnippet)}</td>
          <td><span class="status-tag alt">Logged</span></td>
        `;
        tbody.prepend(tr);
        rowCount += 1;
        document.getElementById("syncCount").textContent = `${rowCount} rows`;
        document.getElementById("syncStatusText").innerHTML =
          `Captured live test inquiry into <strong>${escapeHtml(sc.sheetName)}</strong>.`;
      }
    }, 480));
  }

  function initAutomationLab() {
    const tabsContainer = document.getElementById("scenarioTabs");
    if (!tabsContainer) return;

    const keys = Object.keys(DATA.automationScenarios);
    tabsContainer.innerHTML = keys
      .map((k) => {
        const s = DATA.automationScenarios[k];
        return `<button type="button" class="filter-btn ${k === currentScenarioKey ? "active" : ""}" data-scenario="${escapeHtml(k)}" role="tab" aria-selected="${k === currentScenarioKey}">${escapeHtml(s.label)}</button>`;
      })
      .join("");

    tabsContainer.querySelectorAll("[data-scenario]").forEach((btn) => {
      btn.addEventListener("click", () => renderScenario(btn.getAttribute("data-scenario")));
    });

    const runBtn = document.getElementById("runSimBtn");
    if (runBtn) runBtn.addEventListener("click", runSimulation);

    const form = document.getElementById("demoChatForm");
    const input = document.getElementById("demoChatInput");
    if (form && input) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!input.value.trim()) return;
        handleUserDemoMessage(input.value);
        input.value = "";
      });
    }

    renderScenario(currentScenarioKey);
  }

  // =========================================================================
  // 9. Contact Form -> Secure Google Sheets CRM Backend
  // =========================================================================
  function generateSubmissionId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "sub_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
  }

  function initContactForm() {
    const form = document.getElementById("contactForm");
    const success = document.getElementById("formSuccess");
    const resetBtn = document.getElementById("resetFormBtn");
    const errorBanner = document.getElementById("formErrorBanner");
    const errorMsg = document.getElementById("formErrorMsg");
    const retryBtn = document.getElementById("retrySubmitBtn");
    const submitBtn = document.getElementById("submitInquiryBtn");
    const submitLabel = document.getElementById("submitBtnLabel");
    if (!form || !success) return;

    const inputName = document.getElementById("inputName");
    const inputEmail = document.getElementById("inputEmail");
    const inputWhatsapp = document.getElementById("inputWhatsapp");
    const inputBusinessName = document.getElementById("inputBusinessName");
    const inputBusiness = document.getElementById("inputBusiness");
    const inputService = document.getElementById("inputService");
    const inputBudget = document.getElementById("inputBudget");
    const inputMessage = document.getElementById("inputMessage");
    const inputWebsite = document.getElementById("inputWebsite");
    const errEmail = document.getElementById("errEmail");
    const errWhatsapp = document.getElementById("errWhatsapp");

    let formLoadedAt = Date.now();
    let isSubmitting = false;
    let currentSubmissionId = generateSubmissionId();

    function setFieldError(el, hasError, customMsg, errSpan) {
      if (!el) return !hasError;
      const wrapper = el.closest(".field");
      if (wrapper) wrapper.classList.toggle("error", hasError);
      if (errSpan && customMsg) errSpan.textContent = customMsg;
      return !hasError;
    }

    function validateAll() {
      const nameVal = inputName.value.trim();
      const emailVal = inputEmail.value.trim();
      const waVal = inputWhatsapp.value.trim();
      const waDigits = waVal.replace(/\D/g, "");
      const bizVal = inputBusiness.value;
      const svcVal = inputService.value;
      const msgVal = inputMessage.value.trim();

      let ok = true;
      ok = setFieldError(inputName, nameVal.length < 2) && ok;

      if (!emailVal && !waVal) {
        ok = setFieldError(inputEmail, true, "Provide an email or WhatsApp number.", errEmail) && ok;
        ok = setFieldError(inputWhatsapp, true, "Provide a WhatsApp number or email.", errWhatsapp) && ok;
      } else {
        const badEmail = emailVal.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal);
        const badPhone = waVal.length > 0 && (waDigits.length < 7 || waDigits.length > 15);
        ok = setFieldError(inputEmail, badEmail, "Please enter a valid email address.", errEmail) && ok;
        ok = setFieldError(inputWhatsapp, badPhone, "Enter a valid WhatsApp number (7-15 digits).", errWhatsapp) && ok;
      }

      ok = setFieldError(inputBusiness, !bizVal) && ok;
      ok = setFieldError(inputService, !svcVal) && ok;
      ok = setFieldError(inputMessage, msgVal.length < 10) && ok;
      return ok;
    }

    function buildBriefText(data, refId) {
      const header = refId ? `Hi Jagmaan,\nRef: ${refId}\n\n` : "Hi Jagmaan,\n\n";
      return (
        header +
        `Name: ${data.clientName}\n` +
        `Email: ${data.email || "—"}\n` +
        `WhatsApp: ${data.whatsapp || "—"}\n` +
        `Business: ${data.businessName || "—"} (${data.businessType})\n` +
        `Service: ${data.serviceRequired}\n` +
        `Budget: ${data.budget || "Not specified"}\n` +
        `Preferred Contact: ${data.preferredContactMethod}\n\n` +
        `Project Details:\n${data.projectDescription}`
      );
    }

    function collectPayload() {
      const prefEl = form.querySelector('input[name="preferredContactMethod"]:checked');
      return {
        action: "inquiry.create",
        submissionId: currentSubmissionId,
        elapsedMs: Date.now() - formLoadedAt,
        website: inputWebsite ? inputWebsite.value : "",
        clientName: inputName.value.trim(),
        email: inputEmail.value.trim(),
        whatsapp: inputWhatsapp.value.trim(),
        businessName: inputBusinessName ? inputBusinessName.value.trim() : "",
        businessType: inputBusiness.value,
        serviceRequired: inputService.value,
        budget: inputBudget ? inputBudget.value.trim() : "",
        preferredContactMethod: prefEl ? prefEl.value : "Either",
        projectDescription: inputMessage.value.trim()
      };
    }

    function showError(message, data) {
      if (!errorBanner) return;
      errorMsg.textContent = message;
      const brief = buildBriefText(data, "");
      const waFallback = document.getElementById("fallbackWaLink");
      const mailFallback = document.getElementById("fallbackMailLink");
      if (waFallback) {
        waFallback.href = `https://wa.me/${CFG.whatsappNumber || "917973332121"}?text=${encodeURIComponent(brief)}`;
      }
      if (mailFallback) {
        mailFallback.href = `mailto:${CFG.email || "alljagmaan@gmail.com"}?subject=${encodeURIComponent("Project Inquiry — " + data.serviceRequired)}&body=${encodeURIComponent(brief)}`;
      }
      errorBanner.hidden = false;
    }

    function setLoading(loading) {
      isSubmitting = loading;
      if (submitBtn) {
        submitBtn.disabled = loading;
        submitBtn.classList.toggle("is-loading", loading);
      }
      if (submitLabel) {
        submitLabel.textContent = loading ? "Saving Inquiry..." : "Send Project Inquiry";
      }
      if (retryBtn) retryBtn.disabled = loading;
    }

    // Clear inline validation error when user edits a field
    form.querySelectorAll("input, select, textarea").forEach((el) => {
      el.addEventListener("input", () => {
        const wrapper = el.closest(".field");
        if (wrapper && wrapper.classList.contains("error")) {
          wrapper.classList.remove("error");
        }
        if (el === inputEmail || el === inputWhatsapp) {
          if (inputEmail.value.trim() || inputWhatsapp.value.trim()) {
            const ew = inputEmail.closest(".field");
            const ww = inputWhatsapp.closest(".field");
            if (ew && !inputEmail.value.trim()) ew.classList.remove("error");
            if (ww && !inputWhatsapp.value.trim()) ww.classList.remove("error");
          }
        }
      });
    });

    async function submitInquiry() {
      if (isSubmitting) return;
      if (errorBanner) errorBanner.hidden = true;

      if (!validateAll()) {
        const firstErr = form.querySelector(".field.error input, .field.error select, .field.error textarea");
        if (firstErr) firstErr.focus();
        showToast("Please check the highlighted fields.");
        return;
      }

      const payload = collectPayload();
      const apiUrl = (CFG.crmApiUrl || "").trim();

      if (!apiUrl) {
        showError(
          "Google Sheets CRM endpoint is not connected yet. Set crmApiUrl in js/config.js after deploying backend/Code.gs, or message directly via WhatsApp / Email below.",
          payload
        );
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        });

        let result;
        try {
          result = await res.json();
        } catch (parseErr) {
          throw new Error("Received an unexpected response from the CRM server.");
        }

        if (!res.ok || !result || result.ok !== true || !result.inquiryId) {
          throw new Error(
            (result && result.error) || "Could not confirm your inquiry was saved. Please retry."
          );
        }

        const brief = buildBriefText(payload, result.inquiryId);
        document.getElementById("savedInquiryId").textContent = result.inquiryId;
        document.getElementById("sendWhatsappBtn").href =
          `https://wa.me/${CFG.whatsappNumber || "917973332121"}?text=${encodeURIComponent(brief)}`;
        document.getElementById("sendEmailBtn").href =
          `mailto:${CFG.email || "alljagmaan@gmail.com"}?subject=${encodeURIComponent(`[${result.inquiryId}] ${payload.serviceRequired}`)}&body=${encodeURIComponent(brief)}`;
        document.getElementById("successSummary").textContent =
          `Thank you, ${payload.clientName}! Your "${payload.serviceRequired}" inquiry has been saved to Jagmaan's private CRM (${result.submittedAt || "just now"}). Reference ID: ${result.inquiryId}.`;

        form.style.display = "none";
        success.classList.add("visible");
        showToast(`Saved! Ref: ${result.inquiryId}`);
      } catch (err) {
        showError(
          (err && err.message) || "Network error while saving your inquiry. Please retry or use WhatsApp.",
          payload
        );
        showToast("Inquiry not saved — please retry.");
      } finally {
        setLoading(false);
      }
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitInquiry();
    });

    if (retryBtn) {
      retryBtn.addEventListener("click", () => submitInquiry());
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        form.querySelectorAll(".field.error").forEach((f) => f.classList.remove("error"));
        if (errorBanner) errorBanner.hidden = true;
        currentSubmissionId = generateSubmissionId();
        formLoadedAt = Date.now();
        success.classList.remove("visible");
        form.style.display = "block";
      });
    }
  }

  // =========================================================================
  // Boot
  // =========================================================================
  document.addEventListener("DOMContentLoaded", () => {
    initConfigBindings();
    initAmbientCanvas();
    initNavigation();
    renderProjects();
    initProjectFilters();
    initModalEvents();
    initServices();
    initAutomationLab();
    initContactForm();
    initInteractions();
  });
})();
