(function () {
  if (window.__SRE_MD_DOCS_INIT__) return;
  window.__SRE_MD_DOCS_INIT__ = true;

  // ==========================================================================
  // CONFIGURATION (Edit these variables to match your repository structure)
  // ==========================================================================
  const CONFIG = {
    REPO: "Amitmund/amitmund.github.io",
    BRANCH: "main",
    DOCS_FOLDER: "docs",          // Used when you pass a shorthand filename like "netfilter-flow.md"
    SECTION_TITLE: "Reference MD" // Sidebar heading label
  };

  const docs = Array.isArray(window.REF_DOCS) ? window.REF_DOCS : [];
  if (!docs.length) return;

  const navEl = document.querySelector("nav");
  const mainEl = document.querySelector("main");
  if (!navEl || !mainEl) return;

  const cache = new Map();

  const esc = s => String(s).replace(/[&<>"]/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"
  }[c]));

  const isSafeUrl = u => {
    const t = String(u || "").trim();
    if (!t) return false;
    if (/^(#|\/|\.\.?\/|[a-zA-Z0-9_-]+\/)/.test(t)) return true;
    return /^https?:\/\//i.test(t);
  };

  /* Resolves GitHub blob URLs, raw URLs, Gist URLs, and shorthand filenames to fetchable raw URLs */
  function resolveUrls(input) {
    const rawInput = String(input || "").trim();

    // 1. Standard GitHub file URL -> raw.githubusercontent.com
    const ghBlob = rawInput.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/i);
    if (ghBlob) {
      return {
        fetchUrl: `https://raw.githubusercontent.com/${ghBlob[1]}/${ghBlob[2]}/${ghBlob[3]}`,
        webUrl: rawInput
      };
    }

    // 2. Standard GitHub Gist page URL -> gist.githubusercontent.com/.../raw
    const gistWeb = rawInput.match(/^https?:\/\/gist\.github\.com\/([^/]+)\/([a-f0-9]+)(?:#file-(.+))?$/i);
    if (gistWeb) {
      const filePart = gistWeb[3] ? `/${gistWeb[3].replace(/-md$/i, ".md")}` : "";
      return {
        fetchUrl: `https://gist.githubusercontent.com/${gistWeb[1]}/${gistWeb[2]}/raw${filePart}`,
        webUrl: rawInput
      };
    }

    // 3. Already a full URL (raw.githubusercontent.com, gist.githubusercontent.com, CDN, etc.)
    if (/^https?:\/\//i.test(rawInput)) {
      return {
        fetchUrl: rawInput,
        webUrl: rawInput
      };
    }

    // 4. Shorthand filename (e.g. "netfilter-flow.md") -> builds URL from CONFIG
    const cleanPath = rawInput.replace(/^\/+/, "");
    const folderPrefix = CONFIG.DOCS_FOLDER ? `${CONFIG.DOCS_FOLDER.replace(/^\/+|\/+$/g, "")}/` : "";
    return {
      fetchUrl: `https://raw.githubusercontent.com/${CONFIG.REPO}/${CONFIG.BRANCH}/${folderPrefix}${cleanPath}`,
      webUrl: `https://github.com/${CONFIG.REPO}/blob/${CONFIG.BRANCH}/${folderPrefix}${cleanPath}`
    };
  }

  /* Zero-dependency Markdown -> HTML renderer */
  function renderMarkdown(mdText) {
    const codeBlocks = [];
    let src = String(mdText || "").replace(/\r\n/g, "\n");

    src = src.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push({ lang: lang || "text", code: code.replace(/\n$/, "") });
      return `\n@@CODEBLOCK_${idx}@@\n`;
    });

    src = esc(src);

    const inline = line => {
      const inlineCodes = [];
      let out = line.replace(/`([^`]+)`/g, (_, c) => {
        const i = inlineCodes.length;
        inlineCodes.push(`<code>${c}</code>`);
        return `@@IC_${i}@@`;
      });
      out = out
        .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, url) =>
          isSafeUrl(url) ? `<img src="${url}" alt="${alt}" style="max-width:100%;border-radius:8px">` : alt
        )
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) =>
          isSafeUrl(url) ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>` : label
        )
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>");
      return out.replace(/@@IC_(\d+)@@/g, (_, i) => inlineCodes[Number(i)]);
    };

    const lines = src.split("\n");
    const html = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      const cbMatch = line.trim().match(/^@@CODEBLOCK_(\d+)@@$/);
      if (cbMatch) {
        const blk = codeBlocks[Number(cbMatch[1])];
        html.push(
          `<div class="md-code-wrap">` +
            `<button type="button" class="md-cp-btn">Copy</button>` +
            `<pre><code>${blk.code}</code></pre>` +
          `</div>`
        );
        i++;
        continue;
      }

      if (!line.trim()) { i++; continue; }
      if (/^---+$/.test(line.trim())) { html.push("<hr>"); i++; continue; }

      const hMatch = line.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        const lvl = hMatch[1].length;
        html.push(`<h${lvl}>${inline(hMatch[2])}</h${lvl}>`);
        i++;
        continue;
      }

      if (line.startsWith("&gt; ")) {
        const qLines = [];
        while (i < lines.length && lines[i].startsWith("&gt; ")) {
          qLines.push(inline(lines[i].slice(5)));
          i++;
        }
        html.push(`<blockquote>${qLines.join("<br>")}</blockquote>`);
        continue;
      }

      if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]+\s*$/.test(lines[i + 1])) {
        const parseRow = r => r.replace(/^\||\|$/g, "").split("|").map(c => inline(c.trim()));
        const headers = parseRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
          rows.push(parseRow(lines[i]));
          i++;
        }
        html.push(
          `<div class="md-tbl-wrap"><table><thead><tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr></thead>` +
          `<tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`
        );
        continue;
      }

      if (/^\s*[-*]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push(`<li>${inline(lines[i].replace(/^\s*[-*]\s+/, ""))}</li>`);
          i++;
        }
        html.push(`<ul>${items.join("")}</ul>`);
        continue;
      }

      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(`<li>${inline(lines[i].replace(/^\s*\d+\.\s+/, ""))}</li>`);
          i++;
        }
        html.push(`<ol>${items.join("")}</ol>`);
        continue;
      }

      const pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().match(/^@@CODEBLOCK_\d+@@$/) &&
        !lines[i].match(/^#{1,4}\s+/) &&
        !/^\s*[-*]\s+/.test(lines[i]) &&
        !/^\s*\d+\.\s+/.test(lines[i]) &&
        !lines[i].startsWith("&gt; ")
      ) {
        pLines.push(inline(lines[i]));
        i++;
      }
      html.push(`<p>${pLines.join(" ")}</p>`);
    }

    return html.join("\n");
  }

  const style = document.createElement("style");
  style.textContent = `
    #ref-md-nav{display:block !important}
    #ref-md-nav .l{display:flex !important;flex-direction:column;gap:2px}
    #ref-md-pane{
      background:var(--pan, #fff);
      border:1px solid var(--line, #d5dcea);
      border-radius:12px;
      padding:20px 24px;
      line-height:1.65;
      color:var(--ink, #14213d);
    }
    .md-pane-hdr{
      display:flex;
      justify-content:space-between;
      align-items:center;
      gap:10px;
      flex-wrap:wrap;
      padding-bottom:12px;
      margin-bottom:16px;
      border-bottom:1px solid var(--line, #d5dcea);
    }
    .md-pane-hdr h2{margin:0;font:700 22px/1.25 ui-monospace,Menlo,Consolas,monospace}
    .md-pane-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
    .md-pane-actions a,.md-pane-actions button{
      font:600 12.5px system-ui;
      padding:5px 10px;
      border-radius:6px;
      border:1px solid var(--line, #d5dcea);
      background:var(--bg, #f2f5fa);
      color:var(--ink, #14213d);
      text-decoration:none;
      cursor:pointer;
    }
    #ref-md-body h1,#ref-md-body h2,#ref-md-body h3,#ref-md-body h4{margin:20px 0 8px;line-height:1.3}
    #ref-md-body h1{font-size:22px;border-bottom:1px solid var(--line);padding-bottom:6px}
    #ref-md-body h2{font-size:18px;color:var(--acc, #2563eb)}
    #ref-md-body h3{font-size:15.5px}
    #ref-md-body p{margin:8px 0}
    #ref-md-body ul,#ref-md-body ol{margin:8px 0;padding-left:22px}
    #ref-md-body li{margin:4px 0}
    #ref-md-body a{color:var(--acc, #2563eb)}
    #ref-md-body hr{border:0;border-top:1px solid var(--line);margin:18px 0}
    #ref-md-body blockquote{
      margin:10px 0;padding:8px 14px;
      border-left:4px solid var(--acc, #2563eb);
      background:var(--accs, #e6eefc);
      border-radius:0 6px 6px 0;
    }
    #ref-md-body :not(pre) > code{
      font:13px ui-monospace,Menlo,Consolas,monospace;
      background:var(--bg, #f2f5fa);
      color:var(--ink, #14213d);
      padding:1px 5px;
      border-radius:4px;
      border:1px solid var(--line, #d5dcea);
    }
    .md-code-wrap{
      position:relative;
      background:var(--out, #0d172a);
      border:1px solid #24324d;
      border-radius:8px;
      padding:12px 14px;
      margin:12px 0;
    }
    .md-code-wrap pre{
      margin:0;
      white-space:pre-wrap;
      word-break:break-word;
      color:var(--outt, #dbeafe);
      font:13px/1.55 ui-monospace,Menlo,Consolas,monospace;
      padding-right:62px;
    }
    #ref-md-body pre code{
      background:transparent !important;
      border:0 !important;
      padding:0 !important;
      color:inherit !important;
      font:inherit;
    }
    .md-cp-btn{
      position:absolute;top:8px;right:8px;
      background:var(--acc, #2563eb);color:#fff;
      border:0;border-radius:5px;padding:4px 10px;
      font:600 12px system-ui;cursor:pointer;
    }
    .md-tbl-wrap{overflow-x:auto;margin:12px 0}
    #ref-md-body table{width:100%;border-collapse:collapse;font-size:13.5px}
    #ref-md-body th,#ref-md-body td{padding:8px 10px;border:1px solid var(--line);text-align:left}
    #ref-md-body th{background:var(--accs);color:var(--acc);font-weight:700}
  `;
  document.head.appendChild(style);

  const refNavWrap = document.createElement("div");
  refNavWrap.id = "ref-md-nav";
  refNavWrap.innerHTML = `
    <h2>${esc(CONFIG.SECTION_TITLE)}</h2>
    <div class="l">
      ${docs.map((d, i) => `
        <button type="button" class="cmd-btn ref-md-btn" data-md-idx="${i}">
          <span>${esc(d.title)}</span>
          <span class="cnt">md</span>
        </button>
      `).join("")}
    </div>
  `;
  navEl.appendChild(refNavWrap);

  const viewerPane = document.createElement("div");
  viewerPane.id = "ref-md-pane";
  viewerPane.hidden = true;
  mainEl.appendChild(viewerPane);

  function showBuilderView() {
    viewerPane.hidden = true;
    Array.from(mainEl.children).forEach(el => {
      if (el !== viewerPane && el.dataset.mdHidden === "1") {
        el.hidden = false;
        delete el.dataset.mdHidden;
      }
    });
    refNavWrap.querySelectorAll(".ref-md-btn").forEach(b => b.classList.remove("on"));
  }

  const primaryNav = document.getElementById("nav");
  if (primaryNav) {
    primaryNav.addEventListener("click", ev => {
      if (ev.target.closest("button.cmd-btn") && !ev.target.closest(".ref-md-btn")) {
        showBuilderView();
      }
    });
  }

  async function openDoc(idx, forceReload = false) {
    const doc = docs[idx];
    if (!doc) return;

    if (primaryNav) primaryNav.querySelectorAll("button.cmd-btn").forEach(b => b.classList.remove("on"));
    refNavWrap.querySelectorAll(".ref-md-btn").forEach((b, i) => b.classList.toggle("on", i === idx));

    Array.from(mainEl.children).forEach(el => {
      if (el !== viewerPane && !el.hidden) {
        el.dataset.mdHidden = "1";
        el.hidden = true;
      }
    });
    viewerPane.hidden = false;

    const { fetchUrl, webUrl } = resolveUrls(doc.url);
    viewerPane.innerHTML = `
      <div class="md-pane-hdr">
        <h2>${esc(doc.title)}</h2>
        <div class="md-pane-actions">
          <button type="button" id="md-reload-btn">Refresh</button>
          <a href="${esc(webUrl)}" target="_blank" rel="noopener noreferrer">Open on GitHub &nearr;</a>
        </div>
      </div>
      <div id="ref-md-body"><p style="color:var(--mut)">Loading Markdown...</p></div>
    `;

    document.getElementById("md-reload-btn").onclick = () => openDoc(idx, true);

    try {
      let text;
      if (!forceReload && cache.has(fetchUrl)) {
        text = cache.get(fetchUrl);
      } else {
        const res = await fetch(fetchUrl, { cache: forceReload ? "no-store" : "default" });
        if (!res.ok) throw new Error(`HTTP ${res.status} (${res.statusText})`);
        text = await res.text();
        cache.set(fetchUrl, text);
      }

      const bodyEl = document.getElementById("ref-md-body");
      bodyEl.innerHTML = renderMarkdown(text);
      bodyEl.querySelectorAll(".md-cp-btn").forEach(btn => {
        btn.onclick = async () => {
          const code = btn.nextElementSibling.textContent;
          try { await navigator.clipboard.writeText(code); } catch (_) {
            const ta = document.createElement("textarea");
            ta.value = code; document.body.appendChild(ta); ta.select();
            try { document.execCommand("copy"); } catch (_) {}
            ta.remove();
          }
          btn.textContent = "Copied!";
          setTimeout(() => btn.textContent = "Copy", 1400);
        };
      });
    } catch (err) {
      document.getElementById("ref-md-body").innerHTML = `
        <p style="color:#ef4444;font-weight:600">Failed to load Markdown: ${esc(err.message)}</p>
        <p style="font-size:13.5px;color:var(--mut)">Ensure the repository or Gist is public and the URL points to a valid <code>.md</code> file:<br><code>${esc(fetchUrl)}</code></p>
      `;
    }
  }

  refNavWrap.querySelectorAll(".ref-md-btn").forEach(btn => {
    btn.onclick = () => openDoc(Number(btn.dataset.mdIdx));
  });
})();
