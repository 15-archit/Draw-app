# 🎨 Draw App

[![PR Check](https://github.com/15-archit/Draw-app/actions/workflows/pr-check.yml/badge.svg)](https://github.com/15-archit/Draw-app/actions/workflows/pr-check.yml)
[![Build, Scan & Push](https://github.com/15-archit/Draw-app/actions/workflows/build-push.yml/badge.svg)](https://github.com/15-archit/Draw-app/actions/workflows/build-push.yml)
![Kubernetes](https://img.shields.io/badge/Kubernetes-Kind-326CE5?logo=kubernetes&logoColor=white)
![Istio Ambient](https://img.shields.io/badge/Istio-Ambient%20Mode-466BB0?logo=istio&logoColor=white)
![ArgoCD](https://img.shields.io/badge/GitOps-ArgoCD-EF7B4D?logo=argo&logoColor=white)
![OpenTelemetry](https://img.shields.io/badge/Tracing-OTel%20%2B%20Jaeger%20v2-000000?logo=opentelemetry&logoColor=white)

A real-time collaborative whiteboard application inspired by **Excalidraw**, where users can create rooms, join rooms, draw on a shared canvas, and communicate through real-time chat.

The project is built as a **TypeScript monorepo** using **Turborepo and pnpm**, with Next.js applications, Node.js HTTP and WebSocket backends, shared packages, and a PostgreSQL database powered by Prisma.

## ✨ Features

* 🖌️ Interactive drawing canvas
* ✏️ Pencil/freehand drawing
* 🟦 Drawing shapes on the canvas
* 💬 Real-time chat
* 👥 Create and join collaborative rooms
* 🔄 Real-time synchronization using WebSockets
* 🔐 User authentication
* 🎫 JWT-based authorization
* 🔒 Password hashing using bcrypt
* ✅ Request validation using Zod
* 💾 Persistent users, rooms, and chat data
* 🌓 Dark/light mode
* 📱 Responsive frontend
* ⚡ Monorepo architecture using Turborepo
* 🧩 Shared packages for UI, state, types, database, and backend utilities
* 🗄️ PostgreSQL database with Prisma ORM
* 🐳 Docker-based database setup

### ☸️ DevOps, GitOps & Observability Features

* 📦 **Multi-stage `turbo prune` Dockerfiles** for all 4 apps + dedicated Prisma migration runner (`db-migrate`), hardened with non-root users (`UID 1000`)
* 🔐 **Automated DevSecOps CI/CD** via GitHub Actions with Gitleaks secret scanning, live PostgreSQL 18 integration testing (40 Vitest tests), Helm chart validation, and Trivy `CRITICAL` CVE gating
* 🔁 **Pull-based GitOps delivery** with an umbrella Helm chart, ArgoCD App-of-Apps (`prune` + `selfHeal`), automated Git-SHA image tag bumping, and ordered Sync Waves (`-2` → `-1` → `0` → `1`)
* 🛡️ **Zero-trust service mesh** using **Istio Ambient Mode** (`PeerAuthentication: STRICT` HBONE mTLS with SPIFFE identities and zero sidecar containers) and Kubernetes Gateway API routing (including `timeout: 0s` for long-lived WebSockets)
* 🔍 **End-to-end distributed tracing** with **OpenTelemetry Node SDK** + **Jaeger v2** tracing requests from Istio Gateway & Waypoint through Express 5 down to Prisma SQL queries
* 📊 **Real-time metrics & dashboards as code** via `prom-client`, **Prometheus v3** scraping internal `/metrics` over STRICT mTLS, and a provisioned **Grafana 11** dashboard tracking HTTP Golden Signals, active WebSocket connections, and active drawing rooms

## 🖼️ Screenshots

### 🏠 Home / Landing Page

<img width="1920" height="1080" alt="Screenshot (6)" src="https://github.com/user-attachments/assets/1b273afb-a2c8-46e3-948e-50f2648fff61" />

### 🔐 Sign In Page

<img width="1920" height="1080" alt="Screenshot (7)" src="https://github.com/user-attachments/assets/2b0f0682-f603-4dac-8a51-3f14e86b995b" />

### 🆕 Sign Up Page

<img width="1920" height="1080" alt="Screenshot (8)" src="https://github.com/user-attachments/assets/beae60c4-19ef-4cc4-831d-890bfc33a219" />

### 🎨 Drawing Canvas

<img width="1920" height="911" alt="Screenshot (11)" src="https://github.com/user-attachments/assets/7676bf77-d17a-4009-a4a0-647cb1b26f2e" />

### 💬 Real-time Chat

<img width="1920" height="1080" alt="Screenshot (10)" src="https://github.com/user-attachments/assets/3c0a124a-3871-49b0-9c9b-786ef1395260" />

### ☸️ Platform, Service Mesh & Observability

| ArgoCD App-of-Apps (Synced & Healthy) | Jaeger v2 End-to-End SQL Trace |
| :---: | :---: |
| ![ArgoCD App-of-Apps](docs/screenshots/argocd-app-of-apps.png) | ![Jaeger v2 Trace](docs/screenshots/jaeger-sql-trace.png) |

| Grafana Draw App Observability Dashboard | Istio Ambient Zero-Sidecar mTLS (`ztunnel`) |
| :---: | :---: |
| ![Grafana Dashboard](docs/screenshots/grafana-dashboard.png) | ![Istio Ambient mTLS](docs/screenshots/istio-ambient-mtls.png) |

## 🛠️ Tech Stack

### Frontend

* **Next.js**
* **React**
* **TypeScript**
* **Tailwind CSS**
* **Axios**
* **Lucide React**
* **Redux Toolkit**

### Backend

* **Node.js**
* **Express.js**
* **WebSocket**
* **TypeScript**
* **JWT**
* **Zod**
* **bcrypt**

### Database

* **PostgreSQL**
* **Prisma ORM**

### Development & Tooling

* **Turborepo**
* **pnpm Workspaces**
* **Docker**
* **ESLint**
* **Prettier**
* **Git & GitHub**

### DevOps, GitOps & Observability

* **Docker** (multi-stage `turbo prune` builds) & **Docker Hub**
* **GitHub Actions**, **Vitest**, **Supertest**, **Gitleaks**, & **Trivy**
* **Kubernetes (Kind)**, **Helm**, & **ArgoCD** (App-of-Apps + Sync Waves)
* **Istio Ambient Mode** (`ztunnel`, Waypoint Proxy, Kubernetes Gateway API)
* **OpenTelemetry Node SDK** (`@prisma/instrumentation`), **Jaeger v2**, **Prometheus v3** (`prom-client`), & **Grafana 11**

## 🏗️ Architecture

The application uses separate HTTP and WebSocket communication channels.

```text
                         ┌──────────────────────────┐
                         │        Clients           │
                         │                          │
                         │  draw-frontend / web     │
                         └────────────┬─────────────┘
                                      │
                     ┌────────────────┴────────────────┐
                     │                                 │
                  HTTP/REST                         WebSocket
                     │                                 │
                     ▼                                 ▼
          ┌─────────────────────┐          ┌─────────────────────┐
          │    HTTP Backend     │          │   WebSocket Backend │
          │                     │          │                     │
          │ Express + JWT +     │          │ Real-time Events    │
          │ Zod + bcrypt        │          │ Room Communication  │
          └──────────┬──────────┘          └──────────┬──────────┘
                     │                                 │
                     │                                 │
                     └──────────────┬──────────────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │     PostgreSQL      │
                         │                     │
                         │       Prisma        │
                         └─────────────────────┘
```

### Communication Flow

**Authentication & Room APIs**

```text
draw-frontend
      │
      │ HTTP Request
      ▼
http-backend
      │
      ▼
Prisma
      │
      ▼
PostgreSQL
```

**Real-Time Drawing & Collaboration**

```text
User A
   │
   │ WebSocket
   ▼
ws-backend
   │
   ├──────────────► User B
   ├──────────────► User C
   └──────────────► User D
```

**Real-Time Chat**

```text
Client
   │
   │ WebSocket
   ▼
ws-backend
   │
   ├──────────────► Other users
   │
   └──────────────► PostgreSQL
```

### ☸️ Cloud-Native Platform Architecture

Draw App runs as a 5-image containerized monorepo orchestrated on Kubernetes via **GitOps (ArgoCD + Helm)**, secured with **Istio Ambient Mode (zero-sidecar STRICT mTLS)**, and monitored end-to-end with **OpenTelemetry, Jaeger v2, Prometheus, and Grafana**.

```mermaid
flowchart LR
    subgraph CI["CI & DevSecOps (GitHub Actions)"]
        PR["PR Gate<br/>Gitleaks + Postgres 18<br/>40 Vitest Tests + Helm Lint"]
        BUILD["Build & Scan<br/>turbo prune + Buildx<br/>Trivy CRITICAL Gate"]
        REG[("Docker Hub<br/>5 Public Images<br/>Immutable Git SHA")]
        PR --> BUILD --> REG
    end

    subgraph GIT["GitOps Source of Truth"]
        REPO[("GitHub Repository<br/>helm/ · argocd/<br/>mesh/ · observability/")]
    end

    BUILD -- "Auto-bump imageTag<br/>(values-local.yaml)" --> REPO

    subgraph K8S["Kubernetes Cluster (2-Node Kind)"]
        ARGO["ArgoCD App-of-Apps<br/>Auto-Sync & Self-Heal"]
        REPO -- "Pull & Reconcile" --> ARGO

        subgraph MESH["draw-app Namespace (Istio Ambient STRICT mTLS)"]
            GW["Istio Gateway<br/>localhost:8088"]
            WP["Waypoint Proxy<br/>L7 Telemetry"]
            FE["draw-frontend :3001<br/>web :3000"]
            HTTP["http-backend :4001<br/>Express 5 · OTel · /metrics"]
            WS["ws-backend :8080<br/>WebSockets (timeout: 0s)<br/>OTel · /metrics"]
            MIG["db-migrate Job<br/>Sync Wave 0"]
            DB[("PostgreSQL 18<br/>StatefulSet<br/>Sync Wave -1")]

            GW -- "/" --> FE
            GW -- "/api (rewrite)" --> WP --> HTTP
            GW -- "/ws (rewrite, 0s)" --> WS
            MIG -. "prisma migrate deploy" .-> DB
            HTTP -- "HBONE mTLS :15008" --> DB
            WS -- "HBONE mTLS :15008" --> DB
        end

        subgraph OBS["observability Namespace (Ambient-Enrolled)"]
            JAEGER["Jaeger v2<br/>OTLP :4317 / :4318<br/>UI :16686"]
            PROM["Prometheus v3<br/>mTLS /metrics Scrape"]
            GRAF["Grafana 11<br/>Provisioned Dashboard"]
            PROM --> GRAF
        end

        ARGO -. "Sync Waves -2..1" .-> MESH
        ARGO -. "Auto-Sync" .-> OBS
        GW -. "OTLP gRPC :4317" .-> JAEGER
        WP -. "OTLP gRPC :4317" .-> JAEGER
        HTTP -. "OTLP HTTP :4318" .-> JAEGER
        WS -. "OTLP HTTP :4318" .-> JAEGER
        PROM -. "HBONE mTLS Scrape" .-> HTTP
        PROM -. "HBONE mTLS Scrape" .-> WS
    end
```

#### Platform Stack Breakdown

| Layer | Technologies | Implementation in Draw App |
| :--- | :--- | :--- |
| **Containerization** | Docker, `turbo prune --docker`, Next.js Standalone | Multi-stage, hardened non-root images (`node:22-alpine` for frontends; `node:22-slim` + OpenSSL for Prisma backends & migration runner), stripping `npm`/`corepack`/`yarn` from runtime layers. |
| **CI & DevSecOps** | GitHub Actions, Gitleaks, Trivy, Vitest | PR gate scans full Git history for secrets, runs Prisma migrations against a `postgres:18-alpine` service container, validates Helm templates, and runs 40 unit/integration tests. Main pushes scan every image with Trivy (failing on fixable `CRITICAL` CVEs) before publishing immutable Git-SHA tags to Docker Hub. |
| **Packaging & GitOps** | Helm, ArgoCD (App-of-Apps), Kind | Single umbrella chart (`helm/draw-app/`) with automated `prune` and `selfHeal`. Ordered **ArgoCD Sync Waves** (`-2` Secrets → `-1` Postgres → `0` `db-migrate` Job → `1` App Deployments) eliminate database migration race conditions. |
| **Service Mesh** | Istio Ambient Mode, Kubernetes Gateway API | Node-level `ztunnel` enforces `PeerAuthentication: STRICT` HBONE mTLS with SPIFFE identities and **zero sidecar containers** (`1/1` pods). Gateway API routes `/api`, `/ws` (with `timeout: 0s` for long-lived canvas connections), and `/`. |
| **Observability** | OpenTelemetry, Jaeger v2, Prometheus, Grafana | Native OTLP distributed tracing from Istio Gateway & Waypoint through Express 5 into Prisma SQL queries. Prometheus scrapes internal `/metrics` over STRICT mTLS, feeding a version-controlled Grafana dashboard (HTTP Golden Signals + live WebSocket connections & active rooms). |

#### Key Architectural Decisions & Trade-Offs

* **Istio Ambient Mode over Legacy Sidecars:** Eliminates per-pod Envoy sidecar overhead and avoids the Kubernetes Job hang where a completed migration Job stays running because of an injected sidecar. Every workload stays `1/1` while gaining transparent L4 HBONE encryption via `ztunnel`.
* **ArgoCD Sync Waves over `PreSync` Hooks:** A pure `PreSync` hook executes before any chart resource exists and deadlocks on a fresh cluster waiting for PostgreSQL. Using Sync Waves (`-2` → `-1` → `0` → `1`) with a `pg_isready` init container guarantees deterministic boot order on both Day-1 installs and Day-2 rolling updates.
* **Vendor-Neutral Tracing (Jaeger v2 + OTLP):** Uses the OpenTelemetry Collector–based Jaeger v2 (`:4317` gRPC / `:4318` HTTP) and standard OpenTelemetry Node SDK instrumentation so the tracing backend can be swapped without changing application code.
* **Stateful WebSocket Scaling Trade-Off:** The `/ws` route configures `timeouts.request: 0s` and `timeouts.backendRequest: 0s` so Istio never severs active drawing sessions. While Istio consistent-hash load balancing can pin a client to one pod, scaling `ws-backend` horizontally across multiple replicas requires a **Redis Pub/Sub adapter** so room broadcasts synchronize across pods.

#### Real Engineering Challenges Debugged

1. **Trivy CVE Remediation Loop (`next`, `bcrypt`, `cross-spawn`, `proxy-addr`):** Trivy's `CRITICAL` gate blocked initial image pushes on fixable vulnerabilities. Remediated by upgrading `next`, migrating `bcrypt` to v6 (removing `@mapbox/node-pre-gyp` and `tar@6.2.1`), pinning transitive overrides in `package.json`, and stripping `npm`/`corepack`/`yarn` from final runner stages.
2. **Non-Root Security Context (`CreateContainerConfigError`) & Stuck ArgoCD Sync:** Hardening pods with `runAsNonRoot: true` failed kubelet verification on non-numeric `USER node` images, locking ArgoCD on an in-flight sync. Fixed by pinning numeric `runAsUser: 1000` / `runAsGroup: 1000` across Helm templates and clearing the stale ArgoCD `.operation` state.
3. **Scraping `/metrics` Across a `STRICT` mTLS Boundary:** Enforcing `PeerAuthentication: STRICT` in `draw-app` blocked plaintext Prometheus scrapes from `observability` without exposing `/metrics` publicly. Resolved by enrolling `observability` in Ambient Mode via ArgoCD `managedNamespaceMetadata` (`istio.io/dataplane-mode: ambient`) so `ztunnel` transparently wraps scrapes in HBONE mTLS.
4. **Gateway API `404` on `/ws/healthz` Over Valid mTLS:** Gateway requests returned `404` with `x-envoy-upstream-service-time: 6`, proving mTLS routing reached `ws-backend` while forwarding the raw `/ws/healthz` path. Adding a Gateway API `URLRewrite` (`ReplacePrefixMatch: /`) aligned path forwarding while preserving WebSocket query parameters (`?token=...`).
5. **Local Multi-Node Scheduling & Memory Pressure:** Deploying Jaeger v2 hit 99% worker-node memory allocation while the Kind control-plane rejected pods due to its `NoSchedule` taint. Untainting the local control-plane node and right-sizing observability requests balanced all workloads across both nodes at $0 cloud cost.

## 📁 Project Structure

The project follows a **Turborepo monorepo architecture**.

```text
15-archit-draw-app/
│
├── README.md
├── docker-compose.yml
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── .npmrc
│
├── apps/
│   │
│   ├── draw-frontend/
│   │   ├── app/
│   │   │   ├── page.tsx
│   │   │   ├── layout.tsx
│   │   │   ├── canvas/
│   │   │   │   └── [roomid]/
│   │   │   │       └── page.tsx
│   │   │   ├── create-room/
│   │   │   │   └── page.tsx
│   │   │   ├── join-room/
│   │   │   │   └── page.tsx
│   │   │   ├── signin/
│   │   │   │   └── page.tsx
│   │   │   └── signup/
│   │   │       └── page.tsx
│   │   │
│   │   ├── components/
│   │   │   ├── AuthPage.tsx
│   │   │   ├── Canvas.tsx
│   │   │   ├── DarkModeToggle.tsx
│   │   │   ├── Features.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── Hero.tsx
│   │   │   ├── HowItWorks.tsx
│   │   │   ├── IconButton.tsx
│   │   │   ├── Pricing.tsx
│   │   │   └── RoomCanvas.tsx
│   │   │
│   │   └── draw/
│   │       ├── Game.ts
│   │       ├── http.ts
│   │       └── index.ts
│   │
│   ├── http-backend/
│   │   └── src/
│   │       ├── index.ts
│   │       └── middleware.ts
│   │
│   ├── web/
│   │   ├── app/
│   │   │   ├── page.tsx
│   │   │   └── room/
│   │   │       └── [slug]/
│   │   │           └── page.tsx
│   │   │
│   │   ├── components/
│   │   │   ├── ChatRoom.tsx
│   │   │   └── ChatRoomClient.tsx
│   │   │
│   │   └── hooks/
│   │       └── useSocket.ts
│   │
│   └── ws-backend/
│       └── src/
│           └── index.ts
│
└── packages/
    │
    ├── backend-common/
    │   └── src/
    │       └── index.ts
    │
    ├── common/
    │   └── src/
    │       └── types.ts
    │
    ├── db/
    │   ├── prisma/
    │   │   ├── schema.prisma
    │   │   └── migrations/
    │   │
    │   └── src/
    │       └── index.ts
    │
    ├── eslint-config/
    │   ├── base.js
    │   ├── next.js
    │   └── react-internal.js
    │
    ├── store/
    │   └── src/
    │       ├── store.ts
    │       └── userSlice.ts
    │
    ├── typescript-config/
    │   ├── base.json
    │   ├── nextjs.json
    │   └── react-library.json
    │
    └── ui/
        └── src/
            ├── button.tsx
            ├── card.tsx
            └── code.tsx
```

### ☸️ Platform, CI/CD, GitOps & Observability Structure

```text
├── .github/workflows/
│   ├── pr-check.yml                # Gitleaks, Postgres 18 tests, Helm lint & template
│   └── build-push.yml              # 5-service matrix build, Trivy scan, Docker Hub push & GitOps bump
├── docker/
│   ├── draw-frontend.Dockerfile
│   ├── web.Dockerfile
│   ├── http-backend.Dockerfile
│   ├── ws-backend.Dockerfile
│   └── db-migrate.Dockerfile
├── docker-compose.prod.yml         # Full 5-container local production verification stack
├── k8s/
│   └── kind-config.yaml            # 2-node Kind cluster config (ports 8088 / 8443)
├── helm/draw-app/                  # Umbrella Helm chart (Sync Waves -2..1, OTel env, scrape annotations)
├── argocd/
│   ├── root-app.yaml               # App-of-Apps bootstrap manifest
│   └── apps/                       # draw-app.yaml, mesh.yaml, observability.yaml
├── mesh/                           # Istio Ambient STRICT mTLS, Waypoint, Gateway API routes, Telemetry
├── observability/
│   ├── jaeger.yaml                 # Jaeger v2 (OTLP :4317 / :4318, UI :16686)
│   ├── prometheus.yaml             # Prometheus v3 pod discovery & mTLS scraper
│   └── grafana.yaml                # Provisioned datasource & Draw App Observability dashboard JSON
└── docs/screenshots/               # ArgoCD, Jaeger, Grafana, and Istio Ambient proof
```

*(Backend instrumentation & test suites live alongside each service in `apps/http-backend/src/{server,tracing,metrics}.ts`, `apps/http-backend/tests/`, `apps/ws-backend/src/{server,auth,tracing,metrics}.ts`, `apps/ws-backend/tests/`, and `packages/db/tests/`.)*

## 📦 Monorepo Packages

The repository is divided into `apps` and `packages`.

### `apps`

| Application     | Purpose                                                        |
| --------------- | -------------------------------------------------------------- |
| `draw-frontend` | Main collaborative drawing application                         |
| `web`           | Web application containing the real-time chat interface        |
| `http-backend`  | REST API, authentication, room management and protected routes |
| `ws-backend`    | WebSocket server responsible for real-time communication       |

### `packages`

| Package             | Purpose                                   |
| ------------------- | ----------------------------------------- |
| `backend-common`    | Shared backend functionality              |
| `common`            | Shared TypeScript types                   |
| `db`                | Prisma client, schema and database access |
| `eslint-config`     | Shared ESLint configurations              |
| `store`             | Redux store and user state                |
| `typescript-config` | Shared TypeScript configurations          |
| `ui`                | Reusable UI components                    |

This structure allows frontend and backend applications to share common code while keeping each service independent.

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

* **Node.js 18+**
* **pnpm**
* **Docker**
* **Git**

### 1. Clone the repository

```bash
git clone [https://github.com/15-archit/Draw-app.git](https://github.com/15-archit/Draw-app.git)
cd Draw-app
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create the required `.env` files for the database and backend configuration.

Example:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/drawdb"
JWT_SECRET="your-secret-key"
```

> Do not commit your `.env` files or secret keys to GitHub.

### 4. Start PostgreSQL

The project includes a Docker Compose configuration.

```bash
docker compose up -d
```

### 5. Generate Prisma Client

```bash
pnpm prisma generate
```

### 6. Run database migrations

```bash
pnpm prisma migrate dev
```

### 7. Start the development servers

From the root directory:

```bash
pnpm dev
```

Turborepo will run the development tasks configured for the workspace.

### ☸️ Running the Kubernetes, GitOps & Observability Stack Locally ($0 Cost)

> **Additional Prerequisites:** `kind`, `kubectl`, and `helm` (with Docker Desktop running).

1. **Create the 2-node Kind cluster:**
   ```bash
   kind create cluster --config k8s/kind-config.yaml
   ```
   *(If your Docker Desktop memory allocation is ~4 GB per node, untaint the local control-plane node before adding observability workloads: `kubectl taint nodes draw-app-cluster-control-plane node-role.kubernetes.io/control-plane:NoSchedule-`)*

2. **Install ArgoCD & bootstrap the App-of-Apps:**
   ```bash
   kubectl create namespace argocd
   kubectl apply -n argocd --server-side --force-conflicts \
     -f [https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml](https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml)
   kubectl wait --for=condition=available deployment/argocd-server -n argocd --timeout=180s
   kubectl apply -f argocd/root-app.yaml
   ```

3. **Install Gateway API CRDs & Istio Ambient Mode (with OTLP tracing to Jaeger v2):**
   ```bash
   kubectl apply -f [https://github.com/kubernetes-sigs/gateway-api/releases/download/v1.2.1/standard-install.yaml](https://github.com/kubernetes-sigs/gateway-api/releases/download/v1.2.1/standard-install.yaml)
   helm repo add istio [https://istio-release.storage.googleapis.com/charts](https://istio-release.storage.googleapis.com/charts) && helm repo update
   helm install istio-base istio/base -n istio-system --create-namespace
   helm install istiod istio/istiod -n istio-system --set profile=ambient \
     --set meshConfig.enableTracing=true \
     --set meshConfig.extensionProviders[0].name=jaeger-tracing \
     --set meshConfig.extensionProviders[0].opentelemetry.service=jaeger.observability.svc.cluster.local \
     --set meshConfig.extensionProviders[0].opentelemetry.port=4317
   helm install istio-cni istio/cni -n istio-system --set profile=ambient
   helm install ztunnel istio/ztunnel -n istio-system
   ```

4. **Access the live services & observability UIs:**
   * **Draw App (via Istio Gateway):** `http://localhost:8088` (`/api/readyz`, `/ws/healthz`, `/`)
   * **Jaeger v2 UI:** `kubectl port-forward svc/jaeger -n observability 16686:16686` → `http://localhost:16686`
   * **Grafana UI (`admin` / `admin`):** `kubectl port-forward svc/grafana -n observability 3005:3000` → `http://localhost:3005`
   * **ArgoCD UI:** `kubectl port-forward svc/argocd-server -n argocd 8081:443` → `https://localhost:8081`

## 🔐 Authentication

The application uses **JWT-based authentication**.

The authentication flow is:

```text
                    Signup
                       │
                       ▼
                Validate Input
                       │
                       ▼
                Hash Password
                   bcrypt
                       │
                       ▼
                  PostgreSQL


                    Signin
                       │
                       ▼
                Validate User
                       │
                       ▼
                  Generate JWT
                       │
                       ▼
                    Client
                       │
                       ▼
             Authenticated Requests
```

### Authentication Components

* **Zod** validates incoming request data.
* **bcrypt** securely hashes passwords.
* **JWT** is used to authenticate users.
* Authentication middleware protects restricted API routes.

The HTTP authentication middleware is located at:

```text
apps/http-backend/src/middleware.ts
```

## 🔄 Real-Time Collaboration

The application uses **WebSockets** for real-time communication.

The WebSocket server is located at:

```text
apps/ws-backend/src/index.ts
```

When a user performs an action on the canvas, the event can be sent to the WebSocket server and distributed to other users in the same room.

```text
                  User A
                    │
                    │ Drawing Event
                    ▼
             WebSocket Server
                    │
          ┌─────────┼─────────┐
          │         │         │
          ▼         ▼         ▼
       User A     User B     User C
                   │         │
                   └────┬────┘
                        │
                   Same Room
```

This enables collaborative drawing without requiring users to refresh the page.

## 💬 Real-Time Chat

The chat functionality is implemented using WebSockets.

Relevant files include:

```text
apps/web/

├── components/
│   ├── ChatRoom.tsx
│   └── ChatRoomClient.tsx
│
└── hooks/
    └── useSocket.ts
```

The general flow is:

```text
Client
   │
   │ Chat Message
   ▼
WebSocket Server
   │
   ├──────────────► Users in Room
   │
   ▼
PostgreSQL
```

## 🗄️ Database Models

The application uses **PostgreSQL** with **Prisma ORM**.

Database-related code is centralized inside:

```text
packages/db/
```

The Prisma schema is located at:

```text
packages/db/prisma/schema.prisma
```

The main entities include:

```text
User
 │
 ├── id
 ├── name
 ├── username
 ├── email
 └── password

Room
 │
 ├── id
 ├── slug
 └── adminId

Chat
 │
 ├── id
 ├── roomId
 └── message
```

The basic relationship is:

```text
        ┌─────────────┐
        │    User     │
        └──────┬──────┘
               │
               │ creates
               ▼
        ┌─────────────┐
        │    Room     │
        └──────┬──────┘
               │
               │ contains
               ▼
        ┌─────────────┐
        │    Chat     │
        └─────────────┘
```

## 🧩 Shared State

Global user-related state is managed through the shared `store` package:

```text
packages/store/

└── src/
    ├── store.ts
    └── userSlice.ts
```

This allows application-level state such as user information and authentication-related data to be shared across components.

## 🧱 Shared UI Components

Reusable UI components are maintained inside:

```text
packages/ui/
```

Current shared components include:

```text
packages/ui/src/

├── button.tsx
├── card.tsx
└── code.tsx
```

This avoids duplicating common UI components across applications.

## 🐳 Docker

Docker is used to simplify local database setup.

Start the containers:

```bash
docker compose up -d
```

Stop the containers:

```bash
docker compose down
```

Check running containers:

```bash
docker ps
```

### Production Multi-Stage Stack (5 Services)

Build and run all 5 hardened containers (`postgres`, `db-migrate`, `http-backend`, `ws-backend`, `draw-frontend`, and `web`) locally via `docker-compose.prod.yml`:

```bash
COMPOSE_PARALLEL_LIMIT=1 docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml up -d
```

Public CI-verified images are published on Docker Hub under `15archit/draw-app-{http-backend,ws-backend,draw-frontend,web,db-migrate}` with immutable Git-SHA tags.

## 🧪 Available Scripts

Run these commands from the project root:

```bash
# Install dependencies
pnpm install

# Start development servers
pnpm dev

# Build all applications and packages
pnpm build

# Run linting
pnpm lint

# Check TypeScript types
pnpm check-types

# Format the codebase
pnpm format
```

### Testing & Helm Validation

```bash
# Run all 40 unit & integration tests (http-backend, ws-backend, @repo/db)
DATABASE_URL="postgresql://postgres:password@localhost:5432/drawdb" pnpm test

# Lint and dry-run render the Kubernetes Helm chart
helm lint helm/draw-app -f helm/draw-app/values-local.yaml
helm template draw-app helm/draw-app -f helm/draw-app/values-local.yaml > /dev/null
```

## 🧠 Key Concepts Implemented

### Frontend

* React component architecture
* Next.js App Router
* Dynamic routes
* Client-side state management
* Canvas API
* REST API integration
* WebSocket client communication
* Responsive UI
* Dark/light mode

### Backend

* REST API development
* Express.js
* WebSocket server
* JWT authentication
* Authentication middleware
* Zod validation
* Password hashing with bcrypt
* Real-time event broadcasting

### Database

* PostgreSQL
* Prisma ORM
* Database migrations
* Relational data modeling
* User-room-chat relationships

### Architecture

* Monorepo architecture
* Turborepo
* pnpm Workspaces
* Shared packages
* HTTP + WebSocket communication
* Separation of frontend and backend services
* Shared state management

### DevOps & Platform Engineering

* Multi-stage monorepo containerization with `turbo prune` and non-root security contexts
* DevSecOps CI pipelines (Gitleaks secret scanning, Trivy CVE gating, Postgres service containers)
* Declarative Helm packaging & pull-based GitOps with ArgoCD App-of-Apps and Sync Waves
* Zero-sidecar Istio Ambient Mode (`STRICT` HBONE mTLS, Waypoint Proxy, Kubernetes Gateway API)
* Distributed tracing with OpenTelemetry & Jaeger v2 (mesh + Express + Prisma SQL spans)
* Metrics collection & dashboards as code with Prometheus v3 and Grafana 11

## 🧩 Why Turborepo?

Turborepo is used to manage the multiple applications and shared packages in the repository.

The monorepo provides:

* ♻️ Code reusability
* 📦 Shared packages
* ⚡ Faster development workflows
* 🏗️ Better project organization
* 🔄 Consistent configurations
* 🧩 Easier dependency management
* 🚀 Scalable project structure

## 📌 Future Improvements

Some features planned for future development:

* [ ] Undo/redo functionality
* [ ] Eraser tool
* [ ] Selection and move tools
* [ ] Text tool
* [ ] More geometric shapes
* [ ] Line and arrow tools
* [ ] Canvas zoom and pan
* [ ] Export canvas as PNG/SVG
* [ ] Persistent canvas drawings
* [ ] Cursor presence for other users
* [ ] User avatars
* [ ] Room invitation links
* [ ] Improved mobile experience
* [ ] Rate limiting and additional security
* [ ]  gRPC for faster backend communication
* [ ] Production deployment
* [ ] Redis-based WebSocket scaling
* [ ] Horizontal WebSocket server scaling

### ☸️ Platform & Cloud Roadmap

* [x] **Phase 1–2:** Monorepo hardening, health probes, 40 automated Vitest tests, and 5 multi-stage `turbo prune` Dockerfiles
* [x] **Phase 3:** GitHub Actions DevSecOps pipeline (Gitleaks, Postgres 18 CI tests, Trivy CVE gating, Docker Hub SHA tags)
* [x] **Phase 4:** Umbrella Helm chart, ArgoCD App-of-Apps, and ordered Sync Wave Prisma migrations on Kind
* [x] **Phase 5A–5B:** Istio Ambient Mode (`STRICT` mTLS + Gateway API), Jaeger v2 + OpenTelemetry SQL tracing, Prometheus + Grafana dashboards
* [ ] **Phase 5C:** Istio Waypoint L7 90/10 Canary rollout & retry policies for `http-backend`
* [ ] **Phase 6:** Modular Terraform for AWS VPC + Spot-node EKS cluster with automated teardown

## 🎯 What I Learned

Building this project helped me understand and implement:

* Real-time communication using WebSockets
* JWT authentication and authorization
* REST API development
* Database design with PostgreSQL
* Prisma ORM
* React and Next.js
* Canvas-based drawing
* Redux state management
* TypeScript in a full-stack application
* Monorepo architecture with Turborepo
* pnpm workspaces
* Docker-based development environments
* Client-server communication
* Real-time event synchronization
* Shared packages and code reuse
* Separation of HTTP and WebSocket services

### DevOps & Cloud-Native Engineering

* Optimizing monorepo Docker builds with `turbo prune --docker` and remediating real Trivy CVEs
* Designing deterministic Kubernetes deployments with ArgoCD Sync Waves and self-healing GitOps
* Securing pod-to-pod and cross-namespace metrics traffic with Istio Ambient Mode `STRICT` mTLS
* Configuring Kubernetes Gateway API URL rewrites and zero-timeout routes for stateful WebSockets
* Instrumenting Node.js + Prisma workloads with OpenTelemetry and Prometheus for unified observability

## 👨‍💻 Author

**Archit Vats**

Full-Stack Developer | React | Next.js | Node.js | TypeScript

---

⭐ If you found this project useful, consider giving it a star!
