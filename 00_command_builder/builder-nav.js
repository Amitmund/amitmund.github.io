(function () {
  const REPO = "Amitmund/amitmund.github.io";
  const FOLDER = "00_command_builder";
  const CACHE_KEY = "sretoolkit_builders_v1";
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
    "padding:8px 16px",
    "border-bottom:1px solid rgba(128,128,128,0.22)",
    "font:500 13.5px/1.4 system-ui,-apple-system,sans-serif",
    "background:inherit",
    "color:inherit"
  ].join(";");

  bar.innerHTML = `
    <a href="../index.html" style="text-decoration:none;color:inherit;font-weight:600;display:inline-flex;align-items:center;gap:6px">
      <span>&larr;</span><span>SRE Toolkit</span>
    </a>
    <label style="display:inline-flex;align-items:center;gap:8px;margin:0;font-size:13px;font-weight:500">
      <span style="opacity:0.75">Command Builders:</span>
      <select id="sre-builder-switch" aria-label="Switch Command Builder" style="font:inherit;padding:4px 8px;border-radius:6px;border:1px solid rgba(128,128,128,0.35);background:inherit;color:inherit;cursor:pointer"></select>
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
