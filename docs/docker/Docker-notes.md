# Docker CLI & SRE Master Reference Guide

A comprehensive reference covering Docker container lifecycle, images, BuildKit, networking, storage/volumes, observability, security hardening, and production SRE operations—from beginner commands to advanced ("GOD-level") workflows.

---

## 1. Core Architecture & Mental Model

Before combining flags, understand how the pieces fit together:

* **Docker CLI (`docker`)**: Sends REST API commands over a Unix socket (`/var/run/docker.sock`) or TCP/TLS/SSH endpoint (`DOCKER_HOST`) to `dockerd`.
* **Docker Daemon (`dockerd`)**: Manages images, networks, volumes, and lifecycle orchestration, delegating container execution to `containerd` and `runc` (OCI runtime).
* **Images vs. Containers**: An image is a read-only layered filesystem + runtime metadata (`CMD`, `ENTRYPOINT`, `ENV`, `WORKDIR`, `EXPOSE`, `USER`). A container is a runnable instance with a thin writable top layer and isolated Linux namespaces (`pid`, `net`, `mnt`, `ipc`, `uts`, `user`) and `cgroups` limits.
* **BuildKit (`docker buildx`)**: The modern build engine supporting parallel stages, cache mounts (`--mount=type=cache`), secret mounts (`--mount=type=secret`), SSH forwarding, and multi-architecture manifests.

---

## 2. Complete Flags, Options & Parameters Reference

### A. Global Options (Before Subcommand)

| Option / Flag | Parameter / Argument | Purpose |
| --- | --- | --- |
| `-H`, `--host` | `unix:///var/run/docker.sock`, `tcp://host:2376`, `ssh://user@host` | Target daemon socket or remote endpoint |
| `--context`, `-c` | Context name (e.g., `default`, `prod-vps`) | Switch between configured Docker contexts |
| `--config` | Directory path (default `~/.docker`) | Custom client config and auth location |
| `-D`, `--debug` | Boolean flag | Enable verbose client debug output |
| `-l`, `--log-level` | `debug`, `info`, `warn`, `error`, `fatal` | Set client logging verbosity |
| `--tls` / `--tlsverify` | Boolean flags | Use TLS or mutual TLS for daemon connection |

### B. `docker run` & `docker create` Options

| Flag / Option | Example Value | Purpose |
| --- | --- | --- |
| `-d`, `--detach` | Flag | Run container in background and print container ID |
| `-i`, `--interactive` | Flag | Keep `STDIN` open even if not attached |
| `-t`, `--tty` | Flag | Allocate a pseudo-TTY |
| `--name` | `api-worker` | Assign a human-readable container name |
| `--rm` | Flag | Automatically remove container and anonymous volumes on exit |
| `-p`, `--publish` | `8080:80` or `127.0.0.1:8080:80/tcp` | Publish `[host_ip:]host_port:container_port[/proto]` |
| `-P`, `--publish-all` | Flag | Publish all `EXPOSE`d ports to ephemeral host ports |
| `-v`, `--volume` | `vol:/data` or `/host:/app:ro` | Mount named volume or host bind path |
| `--mount` | `type=bind,src=...,dst=...,readonly` | Explicit mount syntax (fails fast if source missing) |
| `--tmpfs` | `/run:rw,noexec,nosuid,size=64m` | Mount an in-memory `tmpfs` filesystem |
| `--network` | `app-net`, `host`, `none`, `container:other` | Attach container to network or share net namespace |
| `--ip`, `--ip6` | `172.28.10.20` | Assign static IPv4/IPv6 on user-defined network |
| `--add-host` | `db.internal:10.0.0.5` | Add `/etc/hosts` entry inside container |
| `--dns` | `1.1.1.1` | Set custom DNS resolver inside container |
| `-e`, `--env` | `ENV=prod` or `DEBUG` | Set environment variable or pass through from host |
| `--env-file` | `.env.prod` | Load environment variables from file |
| `-w`, `--workdir` | `/app` | Set working directory inside container |
| `-u`, `--user` | `1000:1000` or `nobody` | Override UID/GID or `UID:GID` |
| `--restart` | `no`, `always`, `on-failure[:max]`, `unless-stopped` | Container restart policy on exit/daemon start |
| `--cpus` | `2.0` | Limit CPU quota (e.g., `1.5` cores) |
| `--cpuset-cpus` | `0-1` or `0,2` | Pin container execution to specific CPU cores |
| `-m`, `--memory` | `512m`, `2g` | Hard memory limit (`--memory-swap` controls swap) |
| `--memory-reservation` | `256m` | Soft memory limit / reclamation target |
| `--pids-limit` | `256` | Cap number of PIDs/threads to prevent fork bombs |
| `--shm-size` | `256m` | Size of `/dev/shm` (default `64m`) |
| `--read-only` | Flag | Mount root filesystem read-only |
| `--cap-add` / `--cap-drop` | `NET_ADMIN` / `ALL` | Add or drop Linux capabilities |
| `--security-opt` | `no-new-privileges:true`, `seccomp=...` | Apply security options / custom seccomp profile |
| `--health-cmd` | `curl -f http://localhost/health || exit 1` | Define container healthcheck command |
| `--health-interval` / `--retries` / `--timeout` | `15s`, `3`, `5s` | Healthcheck timing and failure threshold |
| `--label` | `service=billing,tier=backend` | Attach key-value metadata labels |

### C. Inspection, Logs, Exec & Stats Options

* **`docker ps`**: `-a` (all including exited), `-q` (IDs only), `-s` (writable/virtual size), `-n N` (last N), `-f` / `--filter` (`status`, `health`, `name`, `label`, `ancestor`, `exited`, `before`, `since`), `--format` (Go template).
* **`docker logs`**: `-f` (follow), `-t` (timestamps), `--tail N` (last N lines), `--since` / `--until` (duration like `30m` or RFC3339 timestamp), `--details` (extra log attributes).
* **`docker exec`**: `-d` (detached), `-i`, `-t`, `-u UID:GID`, `-w DIR`, `-e KEY=VAL` (run inside an already-running container).
* **`docker stats`**: `--no-stream` (single snapshot), `--format` (custom columns), or pass specific container names/IDs.
* **`docker inspect`**: `--format '{{json .State.Health}}'` or `'{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}'`, `--type container|image|volume|network`.

### D. BuildKit (`docker buildx build`) Options

* `-t`, `--tag`: `registry/repo:tag` (repeatable).
* `-f`, `--file`: Path to Dockerfile.
* `--platform`: `linux/amd64`, `linux/arm64`, `linux/arm/v7` (comma-separated for multi-arch).
* `--build-arg`: Non-secret build-time variable (`KEY=VAL`).
* `--secret`: `id=npmrc,src=$HOME/.npmrc` (mounted only during that `RUN` step).
* `--ssh`: `default` (forwards SSH agent to `RUN` commands without leaving keys in layers).
* `--cache-from` / `--cache-to`: `type=registry,ref=...` or `type=local,dest=...`.
* `--target`: Build up to a specific multi-stage target (e.g., `builder` or `prod`).
* `--load` vs. `--push`: Load single-platform image into local daemon vs. push multi-platform/manifest directly to registry.
* `--no-cache`, `--pull`, `--progress=plain`.

---

## 3. Beginner Examples

1. **Verify Docker installation and daemon status:**
```bash
docker version
docker info --format '{{.ServerVersion}} | Storage: {{.Driver}} | Cgroup: {{.CgroupDriver}}'

```


2. **Pull an image and run a simple web container:**
```bash
docker pull nginx:1.27-alpine
docker run -d --name web-demo -p 8080:80 nginx:1.27-alpine

```


3. **List running and stopped containers:**
```bash
docker ps
docker ps -a

```


4. **Read logs and enter a shell inside a running container:**
```bash
docker logs --tail 50 web-demo
docker exec -it web-demo sh

```


5. **Stop, start, and remove a container and image:**
```bash
docker stop web-demo
docker start web-demo
docker rm -f web-demo
docker rmi nginx:1.27-alpine

```


6. **Create a named volume and mount it:**
```bash
docker volume create pgdata
docker run -d --name pg-dev -e POSTGRES_PASSWORD=secret -v pgdata:/var/lib/postgresql/data postgres:16-alpine

```



---

## 4. Intermediate Examples

1. **Create an isolated user-defined bridge network with container DNS:**
```bash
docker network create --driver bridge --subnet 172.28.50.0/24 app-net
docker run -d --name redis-cache --network app-net redis:7-alpine
docker run -d --name api-svc --network app-net -p 127.0.0.1:3000:3000 -e REDIS_HOST=redis-cache my-api:1.0

```


2. **Bind a port strictly to localhost (`127.0.0.1`) so it isn't exposed on public interfaces:**
```bash
docker run -d --name metrics-exporter -p 127.0.0.1:9100:9100 prom/node-exporter:latest

```


3. **Run with environment file, working directory, and restart policy:**
```bash
docker run -d \
  --name worker-1 \
  --env-file /etc/app/worker.env \
  -w /srv/app \
  --restart unless-stopped \
  my-worker:2.3.0 python manage.py rqworker default

```


4. **Filter containers by state and health, and format clean output:**
```bash
docker ps -a --filter "status=exited" --format "table {{.Names}}\t{{.Status}}\t{{.Image}}"
docker ps --filter "health=unhealthy"

```


5. **Tail logs with timestamps from the last 15 minutes:**
```bash
docker logs -f -t --since 15m --tail 100 api-svc

```


6. **Inspect container IP address and mount details:**
```bash
docker inspect --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' api-svc
docker inspect --format '{{json .Mounts}}' api-svc | jq .

```


7. **Safe disk cleanup with age filter:**
```bash
docker system df
docker container prune -f --filter "until=72h"
docker image prune --filter "until=168h" -f

```



---

## 5. Advanced SRE & Production Hardening Examples

1. **Hardened production container (non-root user, read-only rootfs, dropped capabilities, PID & memory/CPU caps):**
```bash
docker run -d \
  --name payment-api \
  --network app-net \
  -p 127.0.0.1:8443:8443 \
  --user 10001:10001 \
  --read-only \
  --tmpfs /tmp:rw,noexec,nosuid,size=64m \
  --tmpfs /run:rw,noexec,nosuid,size=32m \
  --cap-drop ALL \
  --cap-add NET_BIND_SERVICE \
  --security-opt no-new-privileges:true \
  --pids-limit 256 \
  --cpus 2.0 \
  --memory 1g \
  --memory-swap 1g \
  --restart on-failure:5 \
  ghcr.io/amitmund/payment-api:v1.8.2

```


2. **Container with healthcheck and inspecting health history:**
```bash
docker run -d \
  --name health-demo \
  --health-cmd 'wget -qO- http://127.0.0.1:80/ >/dev/null || exit 1' \
  --health-interval 10s \
  --health-timeout 3s \
  --health-retries 3 \
  --health-start-period 5s \
  nginx:1.27-alpine

docker inspect --format '{{.State.Health.Status}} (FailingStreak={{.State.Health.FailingStreak}})' health-demo

```


3. **Multi-stage BuildKit build with secret mount (no secret leaked in layers) and registry cache:**
```bash
docker buildx build \
  --target runtime \
  --platform linux/amd64,linux/arm64 \
  --build-arg BUILD_SHA="$(git rev-parse --short HEAD)" \
  --secret id=github_token,env=GITHUB_TOKEN \
  --cache-from type=registry,ref=ghcr.io/amitmund/app:buildcache \
  --cache-to type=registry,ref=ghcr.io/amitmund/app:buildcache,mode=max \
  -t ghcr.io/amitmund/app:v2.1.0 \
  -t ghcr.io/amitmund/app:latest \
  --push \
  .

```


4. **One-shot `docker stats` snapshot sorted by memory usage:**
```bash
docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.MemPerc}}\t{{.NetIO}}\t{{.BlockIO}}"

```


5. **Run a temporary network troubleshooting sidecar sharing another container's network namespace:**
```bash
docker run --rm -it --network container:payment-api nicolaka/netshoot \
  sh -c "ss -tulpn; curl -i http://127.0.0.1:8443/healthz"

```



---

## 6. "GOD-Level" SRE, Kernel & Incident Response Workflows

1. **Inspect a container's Linux namespaces and PIDs from the host to debug network/cgroup/mount issues:**
```bash
PID=$(docker inspect -f '{{.State.Pid}}' payment-api)
echo "Container root PID on host: $PID"
ls -la /proc/$PID/ns/
cat /proc/$PID/cgroup
nsenter -t "$PID" -n ip addr show
nsenter -t "$PID" -n ss -tulnp

```


2. **Capture packets on a container's network interface without installing `tcpdump` inside the container:**
```bash
PID=$(docker inspect -f '{{.State.Pid}}' payment-api)
nsenter -t "$PID" -n tcpdump -i any -nn -c 100 'tcp port 8443'

```


3. **Live-patch or hot-inspect a misbehaving process with `strace` or `perf` using the container's host PID:**
```bash
PID=$(docker inspect -f '{{.State.Pid}}' payment-api)
sudo strace -p "$PID" -f -e trace=network,file -tt

```


4. **Export, transfer, and load an image offline (air-gapped / bandwidth-constrained nodes):**
```bash
docker save ghcr.io/amitmund/payment-api:v1.8.2 | zstd -T0 -19 > payment-api_v1.8.2.tar.zst
zstd -dc payment-api_v1.8.2.tar.zst | docker load

```


5. **Zero-downtime-style parallel verification & controlled cutover behind a reverse proxy / upstream pool:**
```bash
# Start candidate container alongside existing one on an alternate local port
docker run -d --name payment-api-canary --network app-net -p 127.0.0.1:18443:8443 \
  --health-cmd 'curl -fsS http://127.0.0.1:8443/healthz || exit 1' \
  --health-interval 5s --health-retries 3 \
  ghcr.io/amitmund/payment-api:v1.9.0-rc1

# Wait until healthy before shifting traffic
until [ "$(docker inspect -f '{{.State.Health.Status}}' payment-api-canary)" = "healthy" ]; do
  sleep 2
done

```


6. **Emergency host disk & state triage when `/var/lib/docker` hits 100% usage:**
```bash
# 1. Check largest writable container layers, image layers, volumes, and build cache
docker system df -v

# 2. Find largest container log files on host (json-file / local log driver)
sudo du -sh /var/lib/docker/containers/*/*-json.log 2>/dev/null | sort -hr | head -n 10

# 3. Truncate a runaway container log in-place without restarting the container
sudo truncate -s 0 /var/lib/docker/containers/<CONTAINER_ID>/<CONTAINER_ID>-json.log

```


7. **Audit all running containers for privileged mode, host network, or Docker socket mounts:**
```bash
docker ps -q | xargs -r docker inspect --format '
{{.Name}} | Priv={{.HostConfig.Privileged}} | Net={{.HostConfig.NetworkMode}} | User={{.Config.User}} | Mounts={{range .Mounts}}{{.Type}}:{{.Source}}->{{.Destination}}({{.Mode}}) {{end}}'

```


8. **Remote daemon control over SSH or Docker Context without opening port 2375:**
```bash
docker context create edge-vps --docker "host=ssh://ubuntu@edge-vps.example.com"
docker --context edge-vps ps
docker --context edge-vps stats --no-stream

```



---

## 7. Quick Cheat Sheet: Common SRE Gotchas

* **Mounting `/var/run/docker.sock` into a container** grants root-equivalent access to the entire host—avoid it in production; use CI/CD runners or isolated build agents instead.
* **`--network host`** bypasses network namespace isolation and port mapping—use it only for high-throughput network tooling or observability agents where intentional.
* **PID 1 signal handling**: Shell wrappers (`sh -c "cmd"`) may not forward `SIGTERM` cleanly unless using `exec` (`sh -c "exec cmd"`), causing slow `docker stop` timeouts (default `10s`).
* **JSON / log rotation**: Configure log rotation (`/etc/docker/daemon.json` with `max-size` and `max-file`) so stdout/stderr logs cannot fill the root partition.
