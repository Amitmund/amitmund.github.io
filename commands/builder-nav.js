(function () {
  if (document.getElementById("sre-site-nav")) return;

  const REPO = "Amitmund/amitmund.github.io";
  const FOLDER = "commands";

  const FALLBACK_PAGES = [
    { name: "sre-master-reference.html", title: "SRE Master Reference" },
    { name: "iptables-command-builder.html", title: "iptables Command Builder" },
    { name: "kubectl-command-builder.html", title: "kubectl Command Builder" },
    { name: "openssl-command-builder.html", title: "OpenSSL Command Builder" }
  ];

  const currentFile = window.location.pathname.split("/").pop() || "";

  function toTitle(filename) {
    return filename
      .replace(/\.html?$/i, "")
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, c => c.toUpperCase());
  }

  const currentTitle = currentFile ? toTitle(currentFile) : "SRE Toolkit";

  const style = document.createElement("style");
  style.textContent = `
    #sre-site-nav {
      display: flex !important;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      width: 100%;
      height: 46px;
      max-height: 46px !important;
      position: sticky !important;
      top: 0;
      z-index: 120;
      padding: 0 14px;
      background: var(--pan, #ffffff);
      border-bottom: 1px solid var(--line, #d5dcea);
      color: var(--ink, #14213d);
      font: 600 13px/1 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    }
    #sre-burger {
      display: none;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 32px;
      padding: 0 10px;
      border-radius: 7px;
      border: 1px solid var(--line, #d5dcea);
      background: var(--bg, #f2f5fa);
      color: var(--ink, #14213d);
      font: 700 13px system-ui, sans-serif;
      cursor: pointer;
      flex-shrink: 0;
    }
    #sre-burger svg {
      width: 16px;
      height: 16px;
      stroke: currentColor;
      stroke-width: 2.2;
      fill: none;
    }
    #sre-mobile-title {
      display: none;
      font: 700 13.5px ui-monospace, Menlo, Consolas, monospace;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    #sre-site-nav .sre-desktop-links {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    #sre-site-nav a.sre-pill {
      color: var(--acc, #2563eb);
      text-decoration: none;
      padding: 5px 10px;
      border-radius: 6px;
      background: var(--accs, #e6eefc);
      white-space: nowrap;
    }
    #sre-site-nav a.sre-pill:hover {
      text-decoration: underline;
    }
    #sre-site-nav select.sre-jump {
      width: auto !important;
      min-width: 210px;
      margin: 0 !important;
      padding: 5px 9px;
      border-radius: 6px;
      border: 1px solid var(--line, #d5dcea);
      background: var(--bg, #f2f5fa);
      color: var(--ink, #14213d);
      font: 600 13px system-ui, sans-serif;
    }
    #sre-drawer-site-box {
      display: none;
      padding-bottom: 12px;
      margin-bottom: 12px;
      border-bottom: 1px solid var(--line, #d5dcea);
    }
    #sre-drawer-site-box .sre-drawer-row {
      display: flex;
      gap: 6px;
      margin-bottom: 8px;
    }
    #sre-drawer-site-box a {
      flex: 1;
      text-align: center;
      padding: 6px 8px;
      border-radius: 6px;
      background: var(--accs, #e6eefc);
      color: var(--acc, #2563eb);
      text-decoration: none;
      font: 600 12.5px system-ui, sans-serif;
    }
    #sre-drawer-site-box select {
      width: 100% !important;
      margin: 0 !important;
      padding: 7px 9px;
      border-radius: 6px;
      border: 1px solid var(--line, #d5dcea);
      background: var(--bg, #f2f5fa);
      color: var(--ink, #14213d);
      font: 600 14px system-ui, sans-serif;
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

    /* Mobile off-canvas drawer (<= 780px) */
    @media (max-width: 780px) {
      #sre-burger { display: inline-flex; }
      #sre-mobile-title { display: block; }
      #sre-site-nav .sre-desktop-links,
      #sre-site-nav select.sre-jump { display: none !important; }
      #sre-drawer-site-box { display: block; }

      .app { grid-template-columns: 1fr !important; }
      .app > nav,
      #sre-fallback-drawer {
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
      body.sre-nav-open .app > nav,
      body.sre-nav-open #sre-fallback-drawer {
        transform: translateX(0);
      }
      .app > nav .l {
        display: block !important;
      }
      .app > nav button.cmd-btn {
        width: 100% !important;
      }
    }
  `;
  document.head.appendChild(style);

  /* 1. Sticky Top Bar */
  const bar = document.createElement("header");
  bar.id = "sre-site-nav";
  bar.setAttribute("aria-label", "Site navigation");
  bar.innerHTML = `
    <button type="button" id="sre-burger" aria-expanded="false" aria-label="Toggle navigation menu">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" stroke-linecap="round"/></svg>
      <span>Menu</span>
    </button>
    <span id="sre-mobile-title">${currentTitle}</span>
    <div class="sre-desktop-links">
      <a class="sre-pill" href="../index.html">&larr; All Builders</a>
      <a class="sre-pill" href="sre-master-reference.html">Master Reference</a>
    </div>
    <select class="sre-jump" id="sre-builder-jump-desktop" aria-label="Switch command builder"></select>
  `;
  document.body.insertBefore(bar, document.body.firstChild);

  /* 2. Backdrop Overlay */
  const backdrop = document.createElement("div");
  backdrop.id = "sre-nav-backdrop";
  document.body.appendChild(backdrop);

  /* 3. Attach Site Switcher inside the Page Sidebar (or create fallback drawer) */
  let sidebar = document.querySelector(".app > nav");
  if (!sidebar) {
    sidebar = document.createElement("aside");
    sidebar.id = "sre-fallback-drawer";
    document.body.appendChild(sidebar);
  }

  const drawerSiteBox = document.createElement("div");
  drawerSiteBox.id = "sre-drawer-site-box";
  drawerSiteBox.innerHTML = `
    <div class="sre-drawer-row">
      <a href="../index.html">&larr; All Builders</a>
      <a href="sre-master-reference.html">Master List</a>
    </div>
    <select id="sre-builder-jump-mobile" aria-label="Switch command builder"></select>
  `;
  sidebar.insertBefore(drawerSiteBox, sidebar.firstChild);

  const burgerBtn = document.getElementById("sre-burger");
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

  /* Auto-close drawer on mobile when a section or Reference MD item is chosen */
  sidebar.addEventListener("click", ev => {
    if (window.innerWidth <= 780 && ev.target.closest("button.cmd-btn")) {
      setDrawerOpen(false);
    }
  });

  /* 4. Populate Both Desktop and Mobile Tool Switchers */
  const desktopSel = document.getElementById("sre-builder-jump-desktop");
  const mobileSel = document.getElementById("sre-builder-jump-mobile");

  function populate(pages) {
    const opts =
      `<option value="">Switch command builder...</option>` +
      pages
        .map(p => {
          const sel = p.name === currentFile ? "selected" : "";
          return `<option value="${p.name}" ${sel}>${p.title}</option>`;
        })
        .join("");
    desktopSel.innerHTML = opts;
    mobileSel.innerHTML = opts;
  }

  [desktopSel, mobileSel].forEach(sel => {
    sel.onchange = () => {
      if (sel.value && sel.value !== currentFile) {
        window.location.href = sel.value;
      }
    };
  });

  populate(FALLBACK_PAGES);

  fetch(`https://api.github.com/repos/${REPO}/contents/${FOLDER}`)
    .then(r => (r.ok ? r.json() : Promise.reject()))
    .then(files => {
      if (!Array.isArray(files)) return;
      const htmlPages = files
        .filter(f => f.type === "file" && /\.html?$/i.test(f.name))
        .map(f => ({ name: f.name, title: toTitle(f.name) }));
      if (htmlPages.length) populate(htmlPages);
    })
    .catch(() => {});
})();
