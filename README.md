# BeaconBro — Distributed Coding Practice Platform & AI DSA Mentor

> **A production-grade microservices coding platform** built with **Spring Boot 4 / Spring Cloud**, **Auth0 OAuth2 BFF Security**, **Judge0 Sandboxed Code Execution**, **STOMP WebSockets**, **Spring AI + Cloudflare Workers AI**, and **React 19 + TypeScript + Monaco Editor**.

[![Java](https://img.shields.io/badge/Java-17-orange?style=flat-square&logo=openjdk)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.x-brightgreen?style=flat-square&logo=springboot)](https://spring.io/projects/spring-boot)
[![Spring Cloud](https://img.shields.io/badge/Spring%20Cloud-2025.1.3-blue?style=flat-square&logo=spring)](https://spring.io/projects/spring-cloud)
[![Spring AI](https://img.shields.io/badge/Spring%20AI-2.0.1-purple?style=flat-square)](https://spring.io/projects/spring-ai)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker)](https://www.docker.com/)

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Why This Project Is Technically Complex](#why-this-project-is-technically-complex)
3. [System Architecture & Microservices](#system-architecture--microservices)
4. [Architecture Diagrams](#architecture-diagrams)
5. [Core End-to-End Flows](#core-end-to-end-flows)
6. [Engineering Challenges & How They Were Solved](#engineering-challenges--how-they-were-solved)
7. [API Reference with Request & Response Examples](#api-reference-with-request--response-examples)
8. [Tech Stack](#tech-stack)
9. [Repository Structure](#repository-structure)
10. [Local Development & Deployment Setup](#local-development--deployment-setup)

---

## Project Overview

**BeaconBro** is an interactive Data Structures & Algorithms (DSA) coding platform—similar in capability to LeetCode combined with a personalized AI tutor—engineered as a **7-component distributed system** rather than a monolith.

Users can:
- Authenticate securely via **Auth0 OAuth2 / OIDC** using a **Backend-for-Frontend (BFF)** Gateway (no JWTs exposed in browser `localStorage`).
- Browse, search, filter, and paginate DSA problems across **Java, Python, C, C++, and JavaScript** in a split-pane **Monaco IDE** workspace.
- **Run code** against custom test cases in real time (comparing user output against a server-side reference solution inside **Judge0**).
- **Submit solutions** asynchronously across hidden test suites with **real-time verdict streaming over STOMP WebSockets**.
- Chat with **Beacon AI Teacher**, a Socratic DSA mentor backed by **Spring AI**, persistent JDBC conversation memory, and atomic daily rate quotas—which guides reasoning without giving away submit-ready answers.
- Track coding streaks, submission heatmaps, topic mastery, global leaderboard rankings, bookmarks, and per-problem notes.

---

## Why This Project Is Technically Complex

Building a coding judge + AI mentor as a distributed microservices platform introduces real systems-engineering challenges that rarely appear in standard CRUD applications:

| Dimension | Real-World Complexity |
|---|---|
| **Security & Auth** | BFF OAuth2 session termination at the Gateway + `TokenRelay` to downstream stateless JWT Resource Servers + Machine-to-Machine (`client_credentials`) OAuth2 tokens cached via Caffeine for internal service-to-service RPCs + WebSession CSRF protection. |
| **Untrusted Code Execution** | Batch execution against sandboxed Judge0 workers (`CPU`, `memory`, and `process` limits), Base64 payload encoding/decoding, synchronous dual-execution comparison (*Run*), and asynchronous webhook callbacks (*Submit*). |
| **Concurrency & Race Conditions** | Pre-committing `SubmissionTestResult` UUID rows before dispatching batches to Judge0 so fast callbacks never arrive before DB commit; atomic conditional SQL updates to guarantee single finalization per submission. |
| **Real-Time Messaging** | Proxying STOMP over raw WebSockets through Spring Cloud Gateway (`lb:ws://CODESERVICE`) with `TokenRelay`, strict STOMP `ChannelInterceptor` destination locking, 20s heartbeats to survive cloud proxy idle timeouts, and exponential backoff reconnection. |
| **Asynchronous Eventual Consistency** | Decoupling submission verdict delivery from user statistics & streak aggregation using `@Async` thread pools and PostgreSQL `ON CONFLICT ... DO UPDATE ... GREATEST(...)` idempotent upserts. |
| **AI Guardrails & Cost Control** | Atomic PostgreSQL daily message reservation (`WHERE message_count < limit RETURNING`), JDBC-backed sliding `MessageWindowChatMemory`, and prompt-injection framing for untrusted user code. |

---

## System Architecture & Microservices

```mermaid
flowchart TB
    User["React 19 + Monaco UI (Vite / Vercel)"]

    subgraph Edge["Security & Service Infrastructure"]
        Gateway["BeaconGateway :8071<br/>WebFlux + OAuth2 BFF + CSRF + Bucket4j"]
        Eureka["BeaconServiceDiscovery :8070<br/>Netflix Eureka Registry"]
        Config["BeaconConfig_Server :8088<br/>Spring Cloud Config (Git)"]
    end

    subgraph Services["Domain Microservices (Stateless JWT Resource Servers)"]
        Code["codeService :8080<br/>Problems, Judge0 Runner, STOMP WS"]
        UserSvc["BeaconUser :8083<br/>Profiles, Streaks, Leaderboard, Notes, Bookmarks"]
        AISvc["BeaconTAi :8082<br/>Spring AI Socratic Mentor + Chat Memory"]
    end

    subgraph Infra["External & Sandbox Infrastructure"]
        Auth0["Auth0 OIDC / OAuth2<br/>User Auth + M2M Tokens"]
        Judge0["Judge0 Server & Workers :2358<br/>+ Postgres & Redis"]
        PG["PostgreSQL 16<br/>Application Databases"]
        CF["Cloudflare Workers AI<br/>Llama-3-8B-Instruct"]
    end

    User -- "HTTPS + SESSION Cookie + X-XSRF-TOKEN" --> Gateway
    User -- "WSS STOMP (/beacon/api/v1/code/ws)" --> Gateway
    Gateway -- "OIDC Auth Code Flow" --> Auth0
    Gateway -- "TokenRelay (Bearer JWT)" --> Code
    Gateway -- "TokenRelay (Bearer JWT)" --> UserSvc
    Gateway -- "TokenRelay (Bearer JWT)" --> AISvc

    Code -- "Batch Submit / Poll / Callback" --> Judge0
    Code -- "@Async M2M Stats Update" --> UserSvc
    UserSvc -- "M2M Problem Info / Top Skills" --> Code
    AISvc -- "M2M Problem Context" --> Code
    AISvc -- "OpenAI-Compatible API" --> CF

    Gateway -. "Discovery & Config" .-> Eureka
    Code -. "Discovery & Config" .-> Eureka
    UserSvc -. "Discovery & Config" .-> Eureka
    AISvc -. "Discovery & Config" .-> Eureka
    Gateway -.-> Config
    Code -.-> Config
    UserSvc -.-> Config
    AISvc -.-> Config

    Code --> PG
    UserSvc --> PG
    AISvc --> PG
```

### Service Inventory

| Service | Service ID | Default Port | Context Path | Core Responsibility |
|---|---|---|---|---|
| **BeaconGateway** | `BeaconGateway` | `8071` | `/` | Reactive API Gateway, Auth0 OAuth2 BFF login/logout, CSRF & CORS enforcement, `TokenRelay`, WebSocket routing (`lb:ws://`), Bucket4j + Caffeine rate limiting |
| **BeaconServiceDiscovery** | `Eureka` | `8070` | `/beacon/api/v1` | Netflix Eureka Server for dynamic service registration and discovery |
| **BeaconConfig_Server** | `configServer` | `8088` | `/api` | Centralized Git-backed Spring Cloud Config Server (`Beacon_Config`) with encryption support |
| **codeService** | `CODESERVICE` | `8080` | `/beacon/api/v1/code` | Problem CRUD & dynamic JPA Specification search, language boilerplate templates, Judge0 batch runner & callback processor, STOMP WebSocket broker, `@Async` stats publisher |
| **BeaconUser** | `USERSERVICE` | `8083` | `/beacon/api/v1/user` | Auto-provisioned user profiles, daily login & coding activity tracking, streak/rank computation, leaderboard, bookmarks, and notes |
| **BeaconTAi** | `AISERVICE` | `8082` | `/beacon/api/v1/ai` | Spring AI teacher service with Cloudflare Workers AI (`@cf/meta/llama-3-8b-instruct`), JDBC chat memory, atomic daily quota limiter, prompt-injection protection |
| **frontend** | `frontend` | `5173` | `/` | React 19 SPA with Monaco Editor, resizable IDE layout, WebSocket client, in-memory CSRF fetch interceptor, heatmaps, and AI Teacher UI |

### Gateway Rate Limiting Tiers (Bucket4j + Caffeine)

| Route Prefix | Limit (Requests / Minute / Key) |
|---|---|
| `/beacon/api/v1/ai/**` | `5` req/min |
| `/beacon/api/v1/auth/**` | `10` req/min |
| `/beacon/api/v1/code/**` | `20` req/min |
| `/beacon/api/v1/user/**` | `60` req/min |
| Default fallback | `100` req/min |

---

## Architecture Diagrams

Visual architecture diagrams designed for each subsystem are stored in [`Architectuer_Diagrams/`](./Architectuer_Diagrams):

| Subsystem | Diagram |
|---|---|
| **Authentication & BFF Gateway Flow** | [AuthFlow.png](./Architectuer_Diagrams/AuthFlow.png) |
| **Synchronous Run Code Flow** | [RunFlow.png](./Architectuer_Diagrams/RunFlow.png) |
| **Asynchronous Submission & WebSocket Flow** | [Submission%20Flow.png](./Architectuer_Diagrams/Submission%20Flow.png) |
| **Asynchronous User Stats & Streak Sync** | [Asynchronous%20User%20Update%20Flow%20Architecture.png](./Architectuer_Diagrams/Asynchronous%20User%20Update%20Flow%20Architecture.png) |
| **Beacon AI Teacher Flow** | [Beacon%20AI%20Architectural%20Flow%20Diagram.png](./Architectuer_Diagrams/Beacon%20AI%20Architectural%20Flow%20Diagram.png) |
| **Bookmarks & Cross-Service Aggregation** | [Bookmark%20Microservice%20Architecture%20Flow.png](./Architectuer_Diagrams/Bookmark%20Microservice%20Architecture%20Flow.png) |

---

## Core End-to-End Flows

### 1. Authentication & BFF CSRF Flow
1. Frontend initializes an in-memory CSRF token via `GET /beacon/api/auth/csrf` and attaches it automatically as `X-XSRF-TOKEN` via a global `fetch` interceptor (`csrfService.ts`).
2. Clicking **Login** redirects the browser to `BeaconGateway` (`/oauth2/authorization/auth0`), which executes the Auth0 Authorization Code flow with custom `audience` (`https://api.beacon.com`).
3. `BeaconGateway` stores the OAuth2 access token server-side inside an `HttpOnly`, `Secure`, `SameSite=None` `SESSION` cookie and redirects back to the UI.
4. For every subsequent API or WebSocket request, `BeaconGateway` resolves the session and attaches the JWT `Authorization: Bearer <token>` via `.tokenRelay()` before forwarding to `CODESERVICE`, `USERSERVICE`, or `AISERVICE`.
5. Downstream services validate the JWT directly against Auth0's JWKS issuer URI (`SessionCreationPolicy.STATELESS`).

### 2. Synchronous "Run Code" Flow (Dual Reference Comparison)
1. User edits code in Monaco and submits up to **20 custom test inputs** via `POST /beacon/api/v1/code/submission/run`.
2. `codeService` extracts/wraps both the **user's code** and the problem's **official reference solution** into language-specific runnable templates (`{{USER_SOURCE_CODE}}` replacement).
3. Both `USER` and `REFERENCE` payloads are Base64-encoded and submitted together in a **single Judge0 batch** (`POST /submissions/batch?base64_encoded=true`), tagged with `RunRequestMeta(testCaseIndex, ExecutionType)`.
4. `ExecutorSubmissionService` polls Judge0 every `200ms` (bounded by `application.run_code_maxPolling_time: 20000` ms) until all tokens finish queuing/processing (`status.id` 1 & 2).
5. `RunDecisionMaker` pairs `USER` and `REFERENCE` stdout/stderr/time per test case, determines pass/fail per case, and returns the structured diff synchronously.

### 3. Asynchronous "Submit Code" + Real-Time WebSocket Verdict Flow
1. Frontend opens a STOMP WebSocket to `/beacon/api/v1/code/ws?problemId={id}` and subscribes to `/user/queue/submissions`.
2. User calls `POST /beacon/api/v1/code/submission/`.
3. `ImplSubmissionService` validates the problem/language, wraps source code in the problem template, persists a `Submission` (`PENDING`), and **pre-commits** one `SubmissionTestResult` row (with a generated `UUID`) per test case **before** calling Judge0.
4. `ExecutorSubmissionService` dispatches a batch to Judge0 where each item includes a unique `callback_url`:
   `PUT /beacon/api/v1/code/judge0/callback/{resultId}`
5. The HTTP `POST` returns `201 Created` immediately with the `submissionId` (non-blocking UX).
6. As each Judge0 worker finishes a test case, it triggers `PUT /judge0/callback/{resultId}`.
7. `ExecutorSubmissionService.process(...)` executes an atomic conditional update (`updateIfPending` returns `1` only once, ignoring duplicate callbacks).
8. When `Pending_Count == 0`, `SubmissionFinalResult` computes the final verdict via `DecisionMaker` (worst-case status aggregation, max execution time/memory, first failing test case), updates `Submission`, triggers `@Async` user stats sync, and pushes `SubmissionExecuteResDto` to the specific user via `SimpMessagingTemplate` (`/user/queue/submissions`).

### 4. Asynchronous User Stats & Streak Synchronization
1. Upon submission finalization, `UpdateUserInfoService.updateUserCodingActivityAndUserStat(email)` runs asynchronously on a dedicated `userStatisticsExecutor` thread pool.
2. It aggregates lifetime solved counts (Easy/Medium/Hard), total submissions, total accepted, and today's coding activity from `codeService`'s database.
3. `codeService` obtains a cached Machine-to-Machine Auth0 JWT (`grant_type=client_credentials`) via `GetAccessTokenFromKeycloak` (backed by Caffeine cache).
4. It sends `PUT /user/profile/usercodeactivity` and `PUT /user/profile/userstatics` to `BeaconUser`, which performs an idempotent PostgreSQL upsert and recalculates `currentStreak`, `longestStreak`, and global `rank`.

### 5. Beacon AI Socratic Teacher Flow
1. User sends code, language, `problemId`, and question to `POST /beacon/api/v1/ai/teacher/chat`.
2. `TeacherDailyUsageRepo.reserveMessage(...)` atomically increments today's message count in PostgreSQL (`WHERE message_count < limit RETURNING`) before incurring any LLM cost.
3. `BeaconTAi` fetches the problem's title, topic, description, and constraints from `codeService` using an M2M `client_credentials` token.
4. `UserPromptTemplate` wraps the problem, user source code, and message inside untrusted-data boundaries and calls `ChatClient` (Spring AI 2.0.1 → Cloudflare Workers AI `@cf/meta/llama-3-8b-instruct`) with `MessageChatMemoryAdvisor` (`maxMessages(6)` persisted in JDBC).
5. The mentor returns progressive Socratic guidance (plus optional `isAudio` / `voiceArtist` metadata for client-side TTS playback).

---

## Engineering Challenges & How They Were Solved

### 1. Eliminating Judge0 Callback Race Conditions & Duplicate Finalizations
- **The Problem:** When dispatching a batch of test cases to Judge0 with `callback_url`, fast test cases can finish and hit `/judge0/callback/{resultId}` *before* the outer transaction finishes saving the `SubmissionTestResult` rows—causing `404 Not Found`. Additionally, concurrent callbacks finishing simultaneously could both observe `Pending_Count == 0` and push duplicate WebSocket messages and duplicate stats updates.
- **The Solution:**
  - Separated test-case persistence into a dedicated transactional boundary (`SubmissionTestResultDBServeice.SaveSubmissionTest`) so all `SubmissionTestResult` UUIDs are **committed to PostgreSQL before** the Judge0 HTTP request is ever fired.
  - Guarded callback processing with an atomic conditional update (`updateSubmissionTestResult` returning `0` if the row is no longer `PENDING`), preventing duplicate updates and ensuring `FinalSubmissionResult` executes cleanly once all test cases settle.

### 2. Instant "Run Code" Against Custom Inputs Without Pre-Stored Expected Outputs
- **The Problem:** On a coding platform, users can modify test inputs or enter completely custom `stdin` during *Run*. You don't have pre-computed `expectedOutput` stored in the DB for arbitrary user inputs.
- **The Solution:** `implRunCodeService` fetches the problem's stored `ProblemSolution` for the language, wraps **both** the user's code and the reference solution into runnable code templates, tags each with `ExecutionType.USER` or `ExecutionType.REFERENCE` + `testCaseIndex` via `RunRequestMeta`, and executes all pairs in a **single Judge0 batch**. The service then polls Judge0 in 200ms intervals (capped at 20s), decodes Base64 MIME outputs, and diffs user output vs. reference output per test case.

### 3. Surviving Cloud Reverse-Proxy WebSocket Timeouts & Securing STOMP Channels
- **The Problem:** Cloud reverse proxies (such as Render) silently drop idle WebSocket connections after ~55–60 seconds. On top of that, STOMP WebSockets must pass through `BeaconGateway` with Auth0 JWT authentication while preventing users from subscribing to other users' submission queues or injecting client frames.
- **The Solution:**
  - `BeaconGateway` routes `/beacon/api/v1/code/ws` with `order(-1)`, applies `.tokenRelay()`, and forwards to `lb:ws://CODESERVICE`.
  - `WebSocketConfig` attaches a STOMP `ChannelInterceptor` on the inbound channel that rejects unauthenticated `CONNECT`/`SUBSCRIBE`/`SEND` frames, restricts `SUBSCRIBE` strictly to `/user/queue/submissions`, and blocks all client `SEND` frames (`AccessDeniedException`).
  - On the frontend, `useWebSocket.ts` sends periodic STOMP heartbeat pings (`\n`) every `20s` and reconnects with exponential backoff (`1.5s` × `1.5^n`, capped at `10s`) only disconnecting cleanly on component unmount.

### 4. Zero-LocalStorage Auth + Automatic CSRF Recovery in a Reactive Gateway
- **The Problem:** Storing OAuth2 access tokens in browser `localStorage` exposes them to XSS. Moving to a BFF Gateway with `HttpOnly` session cookies requires CSRF protection on a reactive WebFlux stack, plus handling stale CSRF tokens gracefully after session expiration or server cold starts.
- **The Solution:**
  - `BeaconGateway` stores tokens server-side in `WebSession` (`HttpOnly`, `Secure`, `SameSite=None`) and exposes `/beacon/api/auth/csrf` backed by `WebSessionServerCsrfTokenRepository`.
  - On the frontend, `csrfService.ts` keeps the CSRF token **strictly in JS memory** (never `localStorage` or `sessionStorage`) and installs a global `window.fetch` interceptor that injects `X-XSRF-TOKEN`, `API-VERSION`, and `credentials: 'include'`. If a request receives `403`, it automatically force-refreshes the CSRF token and retries once; on `401`, it triggers centralized session cleanup.
  - **Deployment Lesson Learned:** When hosting the React UI on `*.vercel.app` and the Gateway on `*.onrender.com`, browser third-party cookie restrictions and trailing slashes in CORS origin lists can block the `SESSION` cookie needed by `WebSessionServerCsrfTokenRepository`—highlighting why same-domain reverse proxying (e.g., Vercel rewrites) or custom shared root domains are critical in cross-origin BFF deployments.

### 5. Race-Free AI Daily Quota Enforcement & Prompt-Injection Hardening
- **The Problem:** Naive "read count → check `< limit` → increment" logic allows concurrent requests from the same user to bypass daily AI usage limits. Additionally, passing user-supplied source code and chat messages to an LLM opens the door to prompt injection (e.g., tricking the AI mentor into outputting the full solution).
- **The Solution:**
  - `TeacherDailyUsageRepo.reserveMessage(...)` performs a **single atomic PostgreSQL query**: `INSERT INTO teacher_daily_usage ... ON CONFLICT (user_id, usage_date) DO UPDATE SET message_count = message_count + 1 WHERE message_count < ? RETURNING message_count`. If the returned list is empty, the quota is exhausted with zero race conditions.
  - `UserPromptTemplate` and `Beacon_Ai_Teacher` explicitly isolate problem metadata, student source code, and student messages as untrusted data sections with strict instructions never to emit complete submit-ready solutions.

### 6. Idempotent Async Stats Sync & M2M Token Caching
- **The Problem:** Fetching a new Auth0 `client_credentials` token on every microservice-to-microservice call adds hundreds of milliseconds of latency, and async updates arriving out of order could overwrite newer daily submission counts with older values.
- **The Solution:**
  - Each service (`codeService`, `BeaconUser`, `BeaconTAi`) uses a synchronized `GetAccessTokenFromKeycloak` component backed by a **Caffeine cache**, refreshing the M2M JWT only when within 30 seconds of expiry.
  - `UserCodingActivityRepo.upsertActivity(...)` uses PostgreSQL `ON CONFLICT (user_id, activity_date) DO UPDATE SET submission_count = GREATEST(...), accepted_count = GREATEST(...), problem_solved_count = GREATEST(...)`, guaranteeing monotonicity even if async tasks complete out of order.

### 7. Multi-Language Code Wrapping & Frontend Indentation Dedenting
- **The Problem:** Users write inside a clean `class Solution { ... }` (or Python function signature) in Monaco, while Judge0 needs a complete executable entrypoint (`main`, imports, stdin parsing, stdout serialization) per language.
- **The Solution:**
  - `codespaceApi.ts` (`extractInnerCode`) strips the outer `class Solution { ... }` wrapper and normalizes indentation across lines.
  - On the backend, `CodeFormatting` fetches the matching `ProblemTemplate` for `(problemId, Language)` and injects the user's method body into `{{USER_SOURCE_CODE}}` before Base64-encoding for Judge0.

---

## API Reference with Request & Response Examples

> **Base Gateway URL (Local):** `http://localhost:8071`  
> **Required Headers on Mutating Calls:** `API-VERSION: 1.0`, `X-XSRF-TOKEN: <csrf-token>`, `Content-Type: application/json`, plus browser `SESSION` cookie (`credentials: 'include'`).

---

### 1. Auth & CSRF (`BeaconGateway`)

#### Fetch CSRF Token
`GET /beacon/api/auth/csrf`

**Response (`200 OK`):**
```json
{
  "token": "8b7d4c1e-3f2a-4b90-9a11-7e5f8c2d9a01",
  "headerName": "X-XSRF-TOKEN"
}
```

#### Check Current Authenticated User
`GET /beacon/api/v1/auth/me`

**Response (`200 OK`):**
```text
"Ajit Paul"
```
*(Returns `401 Unauthorized` if no active OAuth2 session exists.)*

---

### 2. Problems (`codeService`)

#### List & Filter Problems (Paginated)
`GET /beacon/api/v1/code/problem/all?difficulty=MEDIUM&topic=Arrays&pageNo=0&pageSize=10&sortBy=createdAt&sortdir=desc`

**Response (`200 OK`):**
```json
{
  "content": [
    {
      "problemId": 1,
      "title": "Two Sum",
      "topic": "Arrays",
      "difficulty": "EASY",
      "acceptance": 49.5
    }
  ],
  "totalElements": 1,
  "totalPages": 1,
  "number": 0,
  "size": 10
}
```

#### Fetch Problem Workspace Details (Codespace View)
`GET /beacon/api/v1/code/problem/codespace/1?lang=JAVA`

**Response (`200 OK`):**
```json
{
  "problemId": 1,
  "title": "Two Sum",
  "description": "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
  "topic": "Arrays",
  "difficulty": "EASY",
  "constrain": [
    "2 <= nums.length <= 10^4",
    "-10^9 <= nums[i] <= 10^9"
  ],
  "companies": ["Google", "Amazon", "Meta"],
  "solutionSignature": "public int[] twoSum(int[] nums, int target) {\n    \n}",
  "testCaseResDtoList": [
    {
      "testCaseId": 10,
      "input": "4\n2 7 11 15\n9",
      "expectedOutput": "0 1",
      "testCaseVisibility": "EXAMPLE",
      "problemSummaryDto": {
        "problemId": 1,
        "problemTitle": "Two Sum"
      }
    }
  ]
}
```

#### Create Problem
`POST /beacon/api/v1/code/problem/`

**Request Body:**
```json
{
  "title": "Two Sum",
  "description": "Find two indices that add up to target.",
  "topic": "Arrays",
  "difficulty": "EASY",
  "constrain": ["2 <= nums.length <= 10000"],
  "companies": ["Google", "Amazon"],
  "timeLimit": 5,
  "memoryLimit": 128000,
  "problemSolutionlist": [
    {
      "language": "JAVA",
      "solutionCode": "public int[] twoSum(int[] nums, int target) { /* ... */ }"
    }
  ],
  "problemTemplates": [
    {
      "language": "JAVA",
      "template": "import java.util.*;\nclass Solution {\n{{USER_SOURCE_CODE}}\n}\npublic class Main { /* runner */ }",
      "signature": "public int[] twoSum(int[] nums, int target) {\n\n}"
    }
  ]
}
```

**Response (`201 Created`):**
```text
"problem creation is sucessfull"
```

---

### 3. Code Execution: Run, Submit & Real-Time WebSocket (`codeService`)

#### Synchronous Run Code (Custom Test Cases vs. Reference Solution)
`POST /beacon/api/v1/code/submission/run`

**Request Body (`RunReqDto`):**
```json
{
  "ProblemId": 1,
  "language": "JAVA",
  "sourceCode": "public int[] twoSum(int[] nums, int target) { Map<Integer,Integer> m = new HashMap<>(); for(int i=0;i<nums.length;i++){ if(m.containsKey(target-nums[i])) return new int[]{m.get(target-nums[i]), i}; m.put(nums[i], i); } return new int[]{}; }",
  "testCases": [
    { "stdin": "4\n2 7 11 15\n9" },
    { "stdin": "3\n3 2 4\n6" }
  ]
}
```

**Response (`201 Created` — `RunFinalResponseDto`):**
```json
{
  "source": "public int[] twoSum(int[] nums, int target) { ... }",
  "runFinalResponseTestcasesDtos": [
    {
      "stdin": "4\n2 7 11 15\n9",
      "userOutput": "0 1",
      "refOutput": "0 1",
      "status": "PASSED",
      "time": "0.112"
    },
    {
      "stdin": "3\n3 2 4\n6",
      "userOutput": "1 2",
      "refOutput": "1 2",
      "status": "PASSED",
      "time": "0.098"
    }
  ]
}
```

#### Asynchronous Code Submission
`POST /beacon/api/v1/code/submission/`

**Request Body (`SubmissionReqDto`):**
```json
{
  "ProblemId": 1,
  "language": "JAVA",
  "sourceCode": "public int[] twoSum(int[] nums, int target) { /* ... */ }"
}
```

**Response (`201 Created`):**
```json
42
```
*(Returns the created `submissionId` immediately; final verdict is delivered over WebSocket.)*

#### Real-Time Verdict via STOMP WebSocket
- **Connect URL:** `ws://localhost:8071/beacon/api/v1/code/ws?problemId=1` (or `wss://...`)
- **STOMP Subscribe Destination:** `/user/queue/submissions`

**Pushed Verdict Payload (`SubmissionExecuteResDto`):**
```json
{
  "id": 42,
  "status": "ACCEPTED",
  "sourceCode": "import java.util.*;\nclass Solution { ... }",
  "language": "JAVA",
  "submissionResultMetaDTo": {
    "executionTime": 0.124,
    "memoryUsed": 38420,
    "testCase": [],
    "actualResultOfTheErrorTestcase": null,
    "errorTestcase": null,
    "totalTestcase": 15,
    "testcasePass": 15
  },
  "submittedAt": "2026-12-12T22:15:30.412"
}
```

#### Fetch Submission History for a Problem
`GET /beacon/api/v1/code/submission/problem/1`

**Response (`200 OK`):**
```json
[
  {
    "submissionId": 42,
    "status": "ACCEPTED",
    "language": "JAVA",
    "executionTime": 124,
    "memoryUsed": 38420,
    "submittedAt": "2026-12-12T22:15:30.412"
  }
]
```

---

### 4. Beacon AI Socratic Teacher (`BeaconTAi`)

#### Send Message to AI Teacher
`POST /beacon/api/v1/ai/teacher/chat`

**Request Body (`TeacherAiReqDto`):**
```json
{
  "problemId": 1,
  "sourceCode": "public int[] twoSum(int[] nums, int target) {\n  for(int i=0; i<nums.length; i++){\n    for(int j=0; j<nums.length; j++){\n      if(nums[i] + nums[j] == target) return new int[]{i, j};\n    }\n  }\n  return new int[]{};\n}",
  "lang": "JAVA",
  "userMessage": "Why does my solution fail on [3, 3] with target 6?",
  "isAudio": false,
  "voiceArtist": ""
}
```

**Response (`200 OK` — `TeacherAiConversationResDto`):**
```json
{
  "role": "Teacher",
  "message": "Look closely at your inner loop starting condition: `j = 0`. When `i = 0` and `j = 0`, your code checks `nums[0] + nums[0] == 6`, reusing the same element twice. How can you adjust `j` so you only compare distinct indices, and what happens to time complexity if you instead remember seen values in a HashMap?",
  "isAudio": false,
  "voiceArtist": ""
}
```

#### Fetch Past AI Conversation for a Problem
`GET /beacon/api/v1/ai/teacher/past/1`

**Response (`200 OK`):**
```json
[
  {
    "role": "me",
    "message": "Why does my solution fail on [3, 3] with target 6?"
  },
  {
    "role": "Teacher",
    "message": "Look closely at your inner loop starting condition..."
  }
]
```

---

### 5. User Profile, Leaderboard, Bookmarks & Notes (`BeaconUser`)

#### Dashboard Sync & Overview (Auto-Provisions User on First Login)
`GET /beacon/api/v1/user/profile/dash`

**Response (`200 OK` — `DashboardViewDto`):**
```json
{
  "userId": 7,
  "email": "developer@example.com",
  "name": "Ajit Paul",
  "registerAt": "2026-09-01",
  "ActiveDate": ["2026-12-12", "2026-12-11"],
  "longestSteak": 14,
  "currentSteak": 5,
  "easy": 18,
  "medium": 11,
  "hard": 3
}
```

#### Full User Profile
`GET /beacon/api/v1/user/profile/info`

**Response (`200 OK` — `ProfileViewDto`):**
```json
{
  "user_rank": 9510,
  "git_link": "https://github.com/Arojit45",
  "linkedin_link": "https://linkedin.com/in/example",
  "email": "developer@example.com",
  "ph_number": "+910000000000",
  "address": "Kolkata, West Bengal, India",
  "user_bio": "Backend engineer practicing distributed systems & DSA.",
  "user_name": "Ajit Paul",
  "total_activeDays": 42,
  "submissions": [
    { "submission_Date": "2026-12-12", "total_Submission": 4 }
  ],
  "easy_level_Q_solve": 18,
  "medium_level_Q_solve": 11,
  "hard_level_Q_solve": 3,
  "topSkills_Dto": [
    { "topic": "Arrays", "Solve_count": 12 },
    { "topic": "Dynamic Programming", "Solve_count": 6 }
  ]
}
```

#### Global Leaderboard
`GET /beacon/api/v1/user/profile/leaderboard`

**Response (`200 OK` — `LeaderBoardViewDto`):**
```json
{
  "usersInfoForLeaderBoardDtos": [
    { "username": "Ajit Paul", "rank": 9510, "totalProblemsSolved": 32 }
  ],
  "currentUsername": "Ajit Paul",
  "rank": 9510,
  "totalProblemsSolved": 32,
  "longestStreak": 14
}
```

#### Bookmarks & Notes
- `POST /beacon/api/v1/user/bookmark/1` → `201 Created` (`true`)
- `GET /beacon/api/v1/user/bookmark/view?pageNo=0&pageLimit=10` → `200 OK` (`BookMarkView[]`)
- `POST /beacon/api/v1/user/note/`
  ```json
  // Request
  { "problemId": 1, "content": "Use HashMap for O(n) single-pass lookup." }
  // Response (200 OK)
  { "content": "Use HashMap for O(n) single-pass lookup.", "isPresent": true }
  ```

---

## Tech Stack

### Backend
- **Java 17**, **Spring Boot 4.1.0 / 4.1.1**, **Spring Cloud 2025.1.3**
- **Spring Cloud Gateway (WebFlux)** + **Netflix Eureka** + **Spring Cloud Config**
- **Spring Security** (OAuth2 BFF Client + Stateless JWT Resource Server + Method Security)
- **Spring Data JPA / Hibernate** + **PostgreSQL 16**
- **Spring WebSocket (STOMP)**
- **Spring AI 2.0.1** (`spring-ai-starter-model-openai` pointing to **Cloudflare Workers AI** `@cf/meta/llama-3-8b-instruct` + `JdbcChatMemoryRepository`)
- **Bucket4j 8.10.1** + **Caffeine** (Rate limiting & M2M token caching)
- **Spring Boot Actuator** + **Micrometer Prometheus**

### Frontend
- **React 19.2**, **TypeScript 6.0**, **Vite 8.2**, **React Router 7**
- **Tailwind CSS v4**, **Lucide Icons**
- **Monaco Editor** (`@monaco-editor/react`), **React Resizable Panels**
- **React Markdown + Remark GFM**, **google-tts-api**

### Infrastructure & Execution Sandbox
- **Judge0** (`judge0/judge0:latest` server + workers, PostgreSQL 16.2, Redis 7.2.4)
- **Auth0** (Production OIDC/OAuth2 + M2M) & **Keycloak + MySQL 8.0** (Local Docker Compose option)
- **Docker Compose**

---

## Repository Structure

```text
BeaconBro/
├── Architectuer_Diagrams/        # System & microservice flow diagrams
├── BeaconServiceDiscovery/       # Eureka Service Discovery server (:8070)
├── BeaconConfig_Server/          # Spring Cloud Config Server (:8088)
├── BeaconGateway/                # Reactive API Gateway, OAuth2 BFF, CSRF, Rate Limiter (:8071)
├── codeService/                  # Problems, Templates, Judge0 Runner, STOMP WS (:8080)
├── BeaconUser/                   # Users, Activity/Streaks, Leaderboard, Bookmarks, Notes (:8083)
├── BeaconTAi/                    # Spring AI Socratic DSA Teacher & JDBC Chat Memory (:8082)
├── docker-compose/               # Judge0, Postgres, Redis, Keycloak & MySQL compose stack
└── frontend/                     # React 19 + TypeScript + Vite + Monaco IDE (:5173)
```

---

## Local Development & Deployment Setup

### 1. Start Infrastructure (Judge0, Postgres, Redis)
Navigate to `docker-compose/.idea/default/` and start the execution engine stack:
```bash
docker compose up -d
```
- Judge0 API runs on `http://localhost:2358`
- Ensure a PostgreSQL database `beaconDb` is running on `localhost:5432` for `codeService`, `BeaconUser`, and `BeaconTAi`.

### 2. Required Environment Variables (Backend)
Configure the following environment variables before starting the Spring Boot services:

| Variable | Used By | Description |
|---|---|---|
| `SPRING_DATASOURCE_URL` / `HOST` / `DATABASE` / `USERNAME` / `PASSWORD` | `codeService`, `BeaconUser`, `BeaconTAi` | PostgreSQL connection credentials |
| `AUTH0_CLIENT_ID`, `AUTH0_CLIENT_SECRET`, `AUTH0_ISSUER_URI`, `REDIRECT_URL` | `BeaconGateway` | Auth0 OIDC client configuration |
| `UI_URL` | `BeaconGateway` | Frontend URL for OAuth2 post-login redirect |
| `KEYCLOAK_TOKEN_URL`, `KEYCLOAK_SERVER_CLIENT_ID`, `KEYCLOAK_SERVER_CLIENT_SECRET` | `codeService`, `BeaconUser`, `BeaconTAi` | Auth0/OIDC M2M `client_credentials` for inter-service calls |
| `CLOUDFLARE_ACCOUNT_ID`, `LLM_API_KEY`, `MODEL_NAME` | `BeaconTAi` | Cloudflare Workers AI credentials (`@cf/meta/llama-3-8b-instruct`) |
| `JUDGE0_API_URL`, `JUDGE0_BASE_URL`, `JUDGE0_CALLBACK_URL` | `codeService` | Judge0 endpoints & callback URL reachable by Judge0 workers |
| `CRON_SECRET_KEY` | All services | Shared secret for `/wakeup` health-cron endpoints |
| `GIT_HUB_USERNAME`, `SSH_PASSWORD`, `ENCRYPT_PASSWORD`, `CONFIG_SERVER_USERNAME`, `CONFIG_SERVER_PASSWORD` | `BeaconConfig_Server` | Git repository & encryption config |

### 3. Boot Order for Backend Microservices
Start services in dependency order:
```bash
# 1. Service Discovery (:8070)
cd BeaconServiceDiscovery && ./mvnw spring-boot:run

# 2. Config Server (:8088) - optional if using local defaults
cd BeaconConfig_Server && ./mvnw spring-boot:run

# 3. Domain Microservices (any order)
cd codeService && ./mvnw spring-boot:run    # :8080
cd BeaconUser  && ./mvnw spring-boot:run    # :8083
cd BeaconTAi   && ./mvnw spring-boot:run    # :8082

# 4. API Gateway (:8071)
cd BeaconGateway && ./mvnw spring-boot:run
```

### 4. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server starts on `http://localhost:5173` and automatically proxies `/beacon/*` (including WebSockets) to `http://localhost:8071`.
