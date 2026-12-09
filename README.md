# amitmund.github.io

```
amitmund.github.io/
├── index.html
└── builders/
    ├── builder-nav.js
    ├── iptables-command-builder.html
    ├── kubectl-command-builder.html
    └── openssl-command-builder.html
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
