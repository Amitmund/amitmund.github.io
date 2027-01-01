(function () {
  // Guard against double-injection if the script is included more than once
  if (document.getElementById("sre-site-nav")) return;

  // =========================================================================
  // 1. CONFIGURATION & CONSTANTS
  // =========================================================================
  const REPO = "Amitmund/amitmund.github.io";
  const FOLDER = "commands";
  const EXCLUDED_PAGES = new Set(["sre-master-reference.html"]);
  const LAZY_PREFIX = "foo-";

  // jsDelivr CDN URL for the site logo (avoids GitHub blob/raw rate limits & headers)
  const LOGO_URL = "https://cdn.jsdelivr.net/gh/Amitmund/amitmund.github.io@main/SREtoolkit.svg";

  // Optional Android / mobile app download link (override via window.SRE_ANDROID_APP_URL if hosted elsewhere)
  const ANDROID_APP_URL =
    typeof window.SRE_ANDROID_APP_URL === "string" && window.SRE_ANDROID_APP_URL.trim()
      ? window.SRE_ANDROID_APP_URL.trim()
      : "../app/sretoolkit-android.apk";

  // Detect whether the page is being viewed on an Android phone/tablet or narrow mobile viewport
  const isAndroidDevice = /Android/i.test(navigator.userAgent || "");
  const isMobileViewport = () => window.matchMedia("(max-width: 780px)").matches;

  const currentFile = window.location.pathname.split("/").pop() || "";

  // =========================================================================
  // 2. BROWSER TAB FAVICON INJECTION
  // =========================================================================
  function injectFavicon() {
    if (!LOGO_URL) return;

    // Update existing icon links if present, otherwise create them
    const rels = ["icon", "shortcut icon"];
    rels.forEach(rel => {
      let link = document.head.querySelector(`link[rel="${rel}"]`);
      if (!link) {
        link = document.createElement("link");
        link.rel = rel;
        document.head.appendChild(link);
      }
      link.type = "image/svg+xml";
      link.href = LOGO_URL;
    });
  }

  injectFavicon();

  // =========================================================================
  // 3. HELPERS (TITLES & GROUPING)
  // =========================================================================
  function toTitle(filename) {
    return filename
      .replace(/\.html?$/i, "")
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, c => c.toUpperCase());
  }

  function groupLabelFor(filename) {
    const base = String(filename || "").toLowerCase();
    const prefix = String(LAZY_PREFIX || "").toLowerCase();
    if (prefix && base.startsWith(prefix)) {
      const clean = prefix.replace(/[-_]+$/, "");
      return clean ? `${clean[0].toUpperCase()}${clean.slice(1)} Labs` : "Prefixed Labs";
    }
    return "SRE & CLI Labs";
  }

  // =========================================================================
  // 4. STYLES (TOP BAR, LOGO, MOBILE DRAWER, ANDROID DOWNLOAD & INDEX GRID)
  // =========================================================================
  const style = document.createElement("style");
  style.textContent = `
    #sre-site-nav {
      display: flex !important;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
      min-height: 46px;
      max-height: none !important;
      position: sticky !important;
      top: 0;
      z-index: 120;
      padding: 6px 12px;
      background: var(--pan, #ffffff);
      border-bottom: 1px solid var(--line, #d5dcea);
      color: var(--ink, #14213d);
      font: 600 13px/1.2 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    }
    #sre-site-nav .sre-left {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      min-width: 0;
    }
    #sre-site-nav .sre-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    #sre-site-nav .sre-brand {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      color: var(--ink, #14213d);
      text-decoration: none;
      font-weight: 700;
      font-size: 13px;
      white-space: nowrap;
    }
    #sre-site-nav .sre-logo {
      height: 24px;
      width: auto;
      display: block;
      object-fit: contain;
    }
    #sre-burger {
      display: none;
      align-items: center;
      justify-content: center;
      gap: 5px;
      height: 32px;
      padding: 0 9px;
      border-radius: 7px;
      border: 1px solid var(--line, #d5dcea);
      background: var(--bg, #f2f5fa);
      color: var(--ink, #14213d);
      font: 700 12.5px system-ui, sans-serif;
      cursor: pointer;
      flex-shrink: 0;
    }
    #sre-burger svg {
      width: 15px;
      height: 15px;
      stroke: currentColor;
      stroke-width: 2.2;
      fill: none;
    }
    #sre-site-nav a.sre-pill,
    #sre-site-nav a.sre-app-btn {
      color: var(--acc, #2563eb);
      text-decoration: none;
      padding: 6px 10px;
      border-radius: 6px;
      background: var(--accs, #e6eefc);
      white-space: nowrap;
      font-size: 12.5px;
    }
    #sre-site-nav a.sre-app-btn {
      display: none;
      background: var(--ok, #0f766e);
      color: #ffffff;
    }
    #sre-site-nav a.sre-app-btn.is-visible {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    #sre-site-nav a.sre-pill:hover,
    #sre-site-nav a.sre-app-btn:hover {
      text-decoration: underline;
    }
    #sre-site-nav select.sre-jump {
      width: auto !important;
      min-width: 195px;
      max-width: 260px;
      margin: 0 !important;
      padding: 6px 8px;
      border-radius: 6px;
      border: 1px solid var(--line, #d5dcea);
      background: var(--bg, #f2f5fa);
      color: var(--ink, #14213d);
      font: 600 12.5px system-ui, sans-serif;
    }
    #sre-nav-backdrop {
      display: none;
      position: fixed;
      inset: 46px 0 0 0;
      background: rgba(6, 10, 20, 0.52);
      backdrop-filter: blur(2px);
      z-index: 105;
    }
    body.sre-nav-open #sre-nav-backdrop {
      display: block;
    }

    #sre-index-groups {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 14px;
      margin: 14px 0;
    }
    #sre-index-groups .sre-group {
      background: var(--pan, #ffffff);
      border: 1px solid var(--line, #d5dcea);
      border-radius: 10px;
      padding: 12px 14px;
    }
    #sre-index-groups .sre-group h2 {
      margin: 0 0 8px;
      font: 700 12px/1.2 system-ui, sans-serif;
      text-transform: uppercase;
      letter-spacing: .06em;
      color: var(--mut, #5b6784);
    }
    #sre-index-groups .sre-group ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    #sre-index-groups .sre-group a {
      color: var(--acc, #2563eb);
      text-decoration: none;
      font-size: 13px;
      font-weight: 500;
    }
    #sre-index-groups .sre-group a:hover {
      text-decoration: underline;
    }

    .sre-drawer-app-card {
      margin-top: 16px;
      padding: 10px;
      border-radius: 8px;
      border: 1px solid var(--line, #d5dcea);
      background: var(--bg, #f2f5fa);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .sre-drawer-app-card img {
      width: 24px;
      height: 24px;
      object-fit: contain;
      flex-shrink: 0;
    }
    .sre-drawer-app-card a {
      color: var(--ok, #0f766e);
      font-weight: 700;
      font-size: 12.5px;
      text-decoration: none;
    }

    @media (max-width: 780px) {
      #sre-burger.has-drawer { display: inline-flex; }
      #sre-site-nav {
        padding: 6px 8px;
        gap: 6px;
      }
      #sre-site-nav .sre-brand span { display: none; }
      #sre-site-nav a.sre-pill,
      #sre-site-nav a.sre-app-btn {
        padding: 6px 8px;
        font-size: 12px;
      }
      #sre-site-nav select.sre-jump {
        min-width: 0;
        flex: 1 1 120px;
        max-width: 175px;
        font-size: 12.5px;
        padding: 6px 6px;
      }

      .app { grid-template-columns: 1fr !important; }
      .app > nav {
        display: block !important;
        position: fixed !important;
        top: 46px !important;
        left: 0 !important;
        bottom: 0 !important;
        width: 290px !important;
        max-width: 84vw !important;
        max-height: none !important;
        margin: 0 !important;
        padding: 14px 12px 32px !important;
        border-right: 1px solid var(--line, #d5dcea) !important;
        border-bottom: 0 !important;
        background: var(--pan, #ffffff) !important;
        overflow-y: auto !important;
        z-index: 110 !important;
        transform: translateX(-105%);
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
        box-shadow: 10px 0 30px rgba(0, 0, 0, 0.28);
      }
      body.sre-nav-open .app > nav {
        transform: translateX(0);
      }
      .app > nav .l {
        display: block !important;
      }
      .app > nav button.cmd-btn {
        width: 100% !important;
      }
    }

    @media print {
      #sre-site-nav, #sre-nav-backdrop { display: none !important; }
    }
  `;
  document.head.appendChild(style);

  // =========================================================================
  // 5. DOM MOUNTING (TOP NAVBAR, LOGO & BACKDROP)
  // =========================================================================
  const bar = document.createElement("header");
  bar.id = "sre-site-nav";
  bar.setAttribute("aria-label", "Site navigation");
  bar.innerHTML = `
    <div class="sre-left">
      <button type="button" id="sre-burger" aria-expanded="false" aria-label="Toggle side navigation">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" stroke-linecap="round"/></svg>
        <span>Sections</span>
      </button>
      <a class="sre-brand" href="../index.html" title="SREtoolkit Home">
        <img class="sre-logo" src="${LOGO_URL}" alt="SREtoolkit logo">
        <span>SREtoolkit</span>
      </a>
      <a class="sre-pill" href="../index.html">&larr; Home</a>
    </div>
    <div class="sre-right">
      <a class="sre-app-btn" id="sre-android-download" href="${ANDROID_APP_URL}" download>Android App</a>
      <select class="sre-jump" id="sre-builder-jump" aria-label="Switch command builder">
        <option value="">Switch tool...</option>
      </select>
    </div>
  `;
  document.body.insertBefore(bar, document.body.firstChild);

  // Hide the logo cleanly if offline or CDN fails to respond
  const navLogo = bar.querySelector(".sre-logo");
  if (navLogo) navLogo.addEventListener("error", () => navLogo.remove());

  const backdrop = document.createElement("div");
  backdrop.id = "sre-nav-backdrop";
  document.body.appendChild(backdrop);

  // =========================================================================
  // 6. MOBILE DRAWER & ANDROID DOWNLOAD VISIBILITY
  // =========================================================================
  const burgerBtn = document.getElementById("sre-burger");
  const androidBtn = document.getElementById("sre-android-download");

  function syncAndroidDownloadVisibility() {
    if (!androidBtn) return;
    const show = isAndroidDevice || isMobileViewport();
    androidBtn.classList.toggle("is-visible", show);
  }

  function setDrawerOpen(open) {
    document.body.classList.toggle("sre-nav-open", open);
    burgerBtn.setAttribute("aria-expanded", String(open));
  }

  burgerBtn.onclick = () => setDrawerOpen(!document.body.classList.contains("sre-nav-open"));
  backdrop.onclick = () => setDrawerOpen(false);
  document.addEventListener("keydown", ev => {
    if (ev.key === "Escape" && document.body.classList.contains("sre-nav-open")) {
      setDrawerOpen(false);
    }
  });

  function bindSidebar() {
    const sidebar = document.querySelector(".app > nav");
    if (!sidebar) return;
    burgerBtn.classList.add("has-drawer");

    // Close drawer after picking a command on mobile
    sidebar.addEventListener("click", ev => {
      if (isMobileViewport() && ev.target.closest("button.cmd-btn")) {
        setDrawerOpen(false);
      }
    });

    // Inject an Android download card with the SVG logo inside the mobile drawer/tab
    if (!sidebar.querySelector(".sre-drawer-app-card")) {
      const card = document.createElement("div");
      card.className = "sre-drawer-app-card";
      card.innerHTML = `
        <img src="${LOGO_URL}" alt="SREtoolkit">
        <div>
          <a href="${ANDROID_APP_URL}" download>Download Android App</a>
          <div style="font-size:11px;color:var(--mut,#5b6784)">APK / Mobile build</div>
        </div>
      `;
      const cardImg = card.querySelector("img");
      if (cardImg) cardImg.addEventListener("error", () => cardImg.remove());
      sidebar.appendChild(card);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      bindSidebar();
      syncAndroidDownloadVisibility();
    });
  } else {
    bindSidebar();
    syncAndroidDownloadVisibility();
  }
  window.addEventListener("resize", syncAndroidDownloadVisibility);

  // =========================================================================
  // 7. TOOL SWITCHER & LANDING PAGE GROUP RENDERING
  // =========================================================================
  const selectEl = document.getElementById("sre-builder-jump");

  function groupPages(pages) {
    const grouped = new Map();
    pages.forEach(p => {
      const grp = groupLabelFor(p.name);
      if (!grouped.has(grp)) grouped.set(grp, []);
      grouped.get(grp).push(p);
    });
    return grouped;
  }

  function renderOptions(pages) {
    const grouped = groupPages(pages);
    const groupsHtml = Array.from(grouped.entries())
      .map(([grp, items]) => {
        const opts = items
          .map(p => {
            const sel = p.name === currentFile ? " selected" : "";
            return `<option value="${p.name}"${sel}>${p.title}</option>`;
          })
          .join("");
        return `<optgroup label="${grp}">${opts}</optgroup>`;
      })
      .join("");

    selectEl.innerHTML = `<option value="">Switch tool...</option>${groupsHtml}`;
  }

  function renderLandingGroups(pages) {
    const host = document.getElementById("sre-index-groups");
    if (!host) return;
    const grouped = groupPages(pages);
    host.innerHTML = Array.from(grouped.entries())
      .map(([grp, items]) => `
        <section class="sre-group">
          <h2>${grp}</h2>
          <ul>
            ${items.map(p => `<li><a href="${p.name}">${p.title}</a></li>`).join("")}
          </ul>
        </section>
      `)
      .join("");
  }

  selectEl.onchange = () => {
    if (selectEl.value && selectEl.value !== currentFile) {
      window.location.href = selectEl.value;
    }
  };

  // =========================================================================
  // 8. GITHUB CONTENTS FETCH (POPULATES DROPDOWN & INDEX)
  // =========================================================================
  fetch(`https://api.github.com/repos/${REPO}/contents/${FOLDER}`)
    .then(r => (r.ok ? r.json() : Promise.reject()))
    .then(files => {
      if (!Array.isArray(files)) return;
      const htmlPages = files
        .filter(f => f.type === "file" && /\.html?$/i.test(f.name) && !EXCLUDED_PAGES.has(f.name))
        .map(f => ({ name: f.name, title: toTitle(f.name) }))
        .sort((a, b) => a.title.localeCompare(b.title));
      if (htmlPages.length) {
        renderOptions(htmlPages);
        renderLandingGroups(htmlPages);
      }
    })
    .catch(() => {});
})();
