(function () {
  if (document.getElementById("sre-top-nav")) return;
  const SITE_TITLE = "SRETOOLKIT";
  const REPO = "Amitmund/amitmund.github.io";
  const FOLDER = "00_command_builder";

  const formatLabel = f => f
    .replace(/\.html?$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, c => c.toUpperCase())
    .trim();

  const normalize = f => f.toLowerCase().replace(/[\s_-]+/g, "-");
  const currentFile = decodeURIComponent(location.pathname.split("/").pop() || "");

  const style = document.createElement("style");
  style.textContent = `
    #sre-top-nav{
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:10px 14px;
      padding:10px 16px;
      border-bottom:1px solid rgba(128,128,128,0.24);
      font:500 13.5px/1.3 ui-monospace,Menlo,Consolas,system-ui,sans-serif;
      background:inherit;
      color:inherit;
      flex-wrap:wrap;
    }
    #sre-top-nav a{
      text-decoration:none;
      color:inherit;
      font-weight:700;
      letter-spacing:0.04em;
      display:inline-flex;
      align-items:center;
      gap:6px;
      white-space:nowrap;
      min-height:34px;
    }
    #sre-top-nav .sre-nav-right{
      display:inline-flex;
      align-items:center;
      gap:8px;
      max-width:100%;
    }
    #sre-builder-switch{
      font:inherit;
      padding:5px 10px;
      border-radius:7px;
      border:1px solid rgba(128,128,128,0.35);
      background:inherit;
      color:inherit;
      cursor:pointer;
      min-height:34px;
      max-width:100%;
    }
    @media(max-width:600px){
      #sre-top-nav{padding:8px 12px}
      #sre-top-nav .sre-nav-right{flex:1 1 auto;justify-content:flex-end}
      #sre-builder-switch{font-size:16px;min-height:38px;max-width:220px}
    }
  `;
  document.head.appendChild(style);

  const bar = document.createElement("div");
  bar.id = "sre-top-nav";
  bar.innerHTML = `
    <a href="../index.html"><span>&larr;</span><span>${SITE_TITLE}</span></a>
    <div class="sre-nav-right">
      <span style="opacity:0.75;font-size:12.5px">Builder:</span>
      <select id="sre-builder-switch" aria-label="Switch Command Builder" disabled>
        <option value="">Loading...</option>
      </select>
    </div>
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

    if (!sorted.length) {
      sel.innerHTML = `<option value="">No builders found</option>`;
      return;
    }

    const curNorm = normalize(currentFile);
    let matched = false;
    const opts = sorted.map(f => {
      const isCur = normalize(f) === curNorm;
      if (isCur) matched = true;
      return `<option value="${f}" ${isCur ? "selected" : ""}>${formatLabel(f)}</option>`;
    });

    if (!matched) {
      opts.unshift(`<option value="" selected>Switch builder...</option>`);
    }

    sel.innerHTML = opts.join("");
    sel.disabled = false;
  }

  async function init() {
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}/contents/${FOLDER}`, {
        headers: { "Accept": "application/vnd.github.v3+json" }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const items = await res.json();
      const files = items
        .filter(i => i.type === "file" && /\.html?$/i.test(i.name))
        .map(i => i.name);

      populate(files);
    } catch (err) {
      sel.innerHTML = `<option value="">Unable to load list</option>`;
    }
  }

  init();
})();
