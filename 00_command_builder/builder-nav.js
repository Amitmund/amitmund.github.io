(function () {
  const SITE_TITLE = "SRETOOLKIT";
  const REPO = "Amitmund/amitmund.github.io";
  const FOLDER = "builders";
  const CACHE_KEY = "sre_cli_builders_v1";
  const FALLBACK = [
    "iptables Command Builder.html",
    "kubectl command builder.html",
    "OpenSSL Command Builder.html"
  ];

  const formatLabel = f => f
    .replace(/\.html?$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, c => c.toUpperCase())
    .trim();

  const currentFile = decodeURIComponent(location.pathname.split("/").pop() || "");

  const bar = document.createElement("div");
  bar.style.cssText = [
    "display:flex",
    "align-items:center",
    "justify-content:space-between",
    "gap:12px",
    "padding:10px 18px",
    "border-bottom:1px solid rgba(128,128,128,0.22)",
    "font:500 13.5px/1.4 ui-monospace,Menlo,Consolas,system-ui,sans-serif",
    "background:inherit",
    "color:inherit",
    "flex-wrap:wrap"
  ].join(";");

  bar.innerHTML = `
    <a href="../index.html" style="text-decoration:none;color:inherit;font-weight:700;display:inline-flex;align-items:center;gap:6px;white-space:nowrap">
      <span>&larr;</span><span>${SITE_TITLE}</span>
    </a>
    <label style="display:inline-flex;align-items:center;gap:8px;margin:0;font-size:13px;font-weight:500;white-space:nowrap">
      <span style="opacity:0.75">Builder:</span>
      <select id="sre-builder-switch" aria-label="Switch Command Builder" style="font:inherit;padding:4px 10px;border-radius:6px;border:1px solid rgba(128,128,128,0.35);background:inherit;color:inherit;cursor:pointer;width:auto"></select>
    </label>
  `;

  document.body.prepend(bar);
  const sel = document.getElementById("sre-builder-switch");
  sel.addEventListener("change", () => {
    if (sel.value) location.href = encodeURIComponent(sel.value);
  });

  function populate(files) {
    const sorted = [...files]
      .filter(f => /\.html?$/i.test(f) && f.toLowerCase() !== "index.html")
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));

    sel.innerHTML = sorted.map(f => {
      const selected = f.toLowerCase() === currentFile.toLowerCase() ? "selected" : "";
      return `<option value="${f}" ${selected}>${formatLabel(f)}</option>`;
    }).join("");
  }

  (async function init() {
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
      if (Array.isArray(cached) && cached.length) return populate(cached);
    } catch (_) {}

    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}/contents/${FOLDER}`);
      if (!res.ok) throw new Error(res.status);
      const items = await res.json();
      const files = items.filter(i => i.type === "file" && /\.html?$/i.test(i.name)).map(i => i.name);
      if (files.length) {
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(files)); } catch (_) {}
        return populate(files);
      }
    } catch (_) {}

    populate(FALLBACK);
  })();
})();
