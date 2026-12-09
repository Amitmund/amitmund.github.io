# amitmund.github.io

```
amitmund.github.io/              <-- Repo root (CONFIG.REPO / CONFIG.BRANCH)
├── index.html
├── docs/                        <-- CONFIG.DOCS_FOLDER ("docs")
│   └── netfilter-flow.md
└── commands/                    <-- Active builder page location
    ├── builder-nav.js
    ├── md-docs.js               <-- Loaded via src="md-docs.js" from commands/
    └── iptables-command-builder.html
```

# In Command-builder.html:

Just add the following line under `<body>`

```
<!-- This is the amitmund.github.io website to add new-command-builder.html files  -->
<script src="builder-nav.js"></script>
```

# In html file:

Make sure you point to correct `REPO` and `FOLDER`

```
<script>
(function () {
  const REPO = "Amitmund/amitmund.github.io";
  const FOLDER = "commands";
```

# In js file

Similar at `builder-nav.js` file. It should point to correct `REPO` and `FOLDER`

```
  const REPO = "Amitmund/amitmund.github.io";
  const FOLDER = "commands";
```

# Adding md file

This is related to `md-docs.js` under the commands, whe

```
<script>
window.REF_DOCS = [
  // 1. Shorthand filename (automatically resolves using CONFIG.REPO + CONFIG.BRANCH + CONFIG.DOCS_FOLDER)
  {
    title: "Netfilter Packet Flow Notes",
    url: "netfilter-flow.md"
  },

  // 2. Standard GitHub web URL (automatically converted to raw for fetching; keeps GitHub editor link)
  {
    title: "iptables Field Manual",
    url: "https://github.com/Amitmund/amitmund.github.io/blob/main/docs/iptables-handbook.md"
  },

  // 3. Direct raw.githubusercontent.com URL (useful for external public repos or specific commit hashes)
  {
    title: "External Repo Cheat Sheet",
    url: "https://raw.githubusercontent.com/Amitmund/amitmund.github.io/main/docs/netfilter-flow.md"
  },

  // 4. GitHub Gist URL (supports both the normal Gist URL and the gist.githubusercontent.com raw URL)
  {
    title: "Quick Lab Notes (Gist)",
    url: "https://gist.github.com/Amitmund/0123456789abcdef0123456789abcdef"
  }
];
</script>
<script src="md-docs.js"></script>
</body>
```

