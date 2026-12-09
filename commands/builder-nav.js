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

  const style = document.createElement("style");
  style.textContent = `
    #sre-site-nav {
      display: flex !important;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px 12px;
      width: 100%;
      max-height: none !important;
      position: relative !important;
      z-index: 50;
      padding: 8px 14px;
      background: var(--pan, #ffffff);
      border-bottom: 1px solid var(--line, #d5dcea);
      color: var(--ink, #14213d);
      font: 600 13px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    }
    #sre-site-nav .sre-nav-links {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    #sre-site-nav a {
      color: var(--acc, #2563eb);
      text-decoration: none;
      padding: 4px 8px;
      border-radius: 6px;
      background: var(--accs, #e6eefc);
      white-space: nowrap;
    }
    #sre-site-nav a:hover {
      text-decoration: underline;
    }
    #sre-site-nav select {
      width: auto !important;
      min-width: 190px;
      max-width: 100%;
      margin: 0 !important;
      padding: 5px 9px;
      border-radius: 6px;
      border: 1px solid var(--line, #d5dcea);
      background: var(--bg, #f2f5fa);
      color: var(--ink, #14213d);
      font: 600 13px system-ui, sans-serif;
    }
    @media (max-width: 600px) {
      #sre-site-nav {
        padding: 8px 10px;
      }
      #sre-site-nav select {
        flex: 1 1 100%;
        width: 100% !important;
        font-size: 16px;
      }
    }
  `;
  document.head.appendChild(style);

  const bar = document.createElement("header");
  bar.id = "sre-site-nav";
  bar.setAttribute("aria-label", "Site navigation");
  bar.innerHTML = `
    <div class="sre-nav-links">
      <a href="../index.html">&larr; All Builders</a>
      <a href="sre-master-reference.html">Master Reference</a>
    </div>
    <select id="sre-builder-jump" aria-label="Switch command builder">
      <option value="">Jump to tool...</option>
    </select>
  `;

  document.body.insertBefore(bar, document.body.firstChild);

  const selectEl = document.getElementById("sre-builder-jump");

  function populate(pages) {
    selectEl.innerHTML =
      `<option value="">Switch command builder...</option>` +
      pages
        .map(p => {
          const sel = p.name === currentFile ? "selected" : "";
          return `<option value="${p.name}" ${sel}>${p.title}</option>`;
        })
        .join("");
  }

  selectEl.onchange = () => {
    if (selectEl.value && selectEl.value !== currentFile) {
      window.location.href = selectEl.value;
    }
  };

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
