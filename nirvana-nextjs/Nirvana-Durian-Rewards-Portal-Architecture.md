# Nirvana Durian Rewards Portal
## Enterprise Architecture & Design Document — Phase 1

**Scope of this document:** Full architecture, database schema, API specification, and workflow design for the entire portal, with **production-depth detail** on four core modules: **Authentication & Security**, **My Profile (incl. Bank Approval Workflow)**, **My GHR**, and the **Approval Engine**. All remaining modules (DR PLUS, E-Certificate, E-Statement, Gallery, Notifications, Settings, AI Assistant, Admin Portal) are specified at blueprint level — enough to implement directly, with full depth to follow in later passes.

---

## 1. Executive Summary

Nirvana Durian Rewards Portal is a self-service customer portal for Golden Harvest Reward (GHR) and DR PLUS holders. It replaces manual customer-service touchpoints for reward tracking, certificate retrieval, statement access, and profile management, while enforcing strict controls (admin approval) around sensitive changes like banking information.

**Design principles:**
- **Premium, restrained UI** — Apple-inspired, black/white/gold, no visual clutter.
- **Zero-trust data changes** — anything financial requires document evidence + human approval.
- **API-first** — the Next.js frontend and any future channel (mobile, agent tooling) consume the same ASP.NET Core REST API.
- **Auditable by default** — every state-changing action writes to an immutable audit log.

**Users:** GHR holders only. No agent, nominee, or third-party login. A separate Admin Portal serves internal staff (Ops, Compliance, Support) under its own role hierarchy.

---

## 2. System Architecture

```mermaid
flowchart TB
    subgraph Client["Client Layer"]
        WEB["Next.js 14 App Router\nReact + TypeScript\nTailwind + Shadcn/UI"]
        ADMIN["Admin Portal (Next.js)\nSeparate app, shared design system"]
    end

    subgraph Edge["Edge / CDN"]
        CDN["CDN (static assets, images)"]
        WAF["WAF + Rate Limiter"]
    end

    subgraph API["Backend — ASP.NET Core Web API"]
        AUTH["Auth Service\n(NRIC/Passport+Pwd+OTP, JWT, Refresh)"]
        PROFILE["Profile Service"]
        GHR["GHR / DR PLUS Service"]
        CERT["Certificate Service"]
        STMT["Statement Service"]
        APPROVAL["Approval Workflow Service"]
        NOTIF["Notification Service"]
        GALLERY["Gallery / CMS Service"]
        AI["AI Assistant Gateway"]
        AUDIT["Audit Logging Service"]
    end

    subgraph Data["Data Layer"]
        PG[("Supabase PostgreSQL\n(primary DB)")]
        BLOB[("Object Storage\n(documents, certs, images)")]
        REDIS[("Redis\n(session/cache/rate-limit)")]
    end

    subgraph External["External Services"]
        SMS["SMS/OTP Gateway"]
        MAIL["Email Provider"]
        LLM["LLM Provider (AI Assistant)"]
    end

    WEB --> CDN
    WEB --> WAF --> API
    ADMIN --> WAF
    AUTH --> PG
    AUTH --> REDIS
    AUTH --> SMS
    PROFILE --> PG
    PROFILE --> BLOB
    APPROVAL --> PG
    APPROVAL --> NOTIF
    GHR --> PG
    CERT --> PG
    CERT --> BLOB
    STMT --> PG
    STMT --> BLOB
    NOTIF --> MAIL
    NOTIF --> SMS
    AI --> LLM
    AI --> PG
    GALLERY --> BLOB
    AUDIT --> PG
```

**Layer notes:**
- **Frontend:** Next.js App Router with server components for data-heavy pages (My GHR, E-Statement) and client components for interactive ones (Settings, AI chat). Framer Motion for transitions; Shadcn/UI as the base component layer, themed to the black/white/gold palette.
- **Backend:** ASP.NET Core Web API (.NET 8), organized as modular services within a single deployable (modular monolith) for Phase 1 — clean seams so any module (e.g. Certificate Service) can be extracted into its own microservice later without a rewrite.
- **Database:** Supabase PostgreSQL — chosen over Neon/Firestore because the relational, highly-normalized nature of rewards/approvals/audit data fits SQL better than a document store, and Supabase bundles Row-Level Security, Storage, and Auth primitives that reduce custom plumbing.
- **Object storage:** Supabase Storage (or S3-compatible) for uploaded bank documents, generated certificate PDFs, and gallery images — never stored as DB blobs.
- **Cache/session:** Redis for refresh-token allow-list, OTP throttling, and rate-limit counters.

---

## 3. Information Architecture & Navigation

```mermaid
flowchart LR
    Login --> OTP --> Dashboard
    Dashboard --> Profile["My Profile"]
    Dashboard --> GHR["My GHR"]
    Dashboard --> DRPLUS["DR PLUS"]
    Dashboard --> Cert["E-Certificate"]
    Dashboard --> Stmt["E-Statement"]
    Dashboard --> Gallery
    Dashboard --> Announce["Announcements"]
    Dashboard --> Notif["Notifications"]
    Dashboard --> Help["Help Centre / FAQ"]
    Dashboard --> Contact["Contact Us"]
    Dashboard --> Settings
    Profile --> BankChange["Bank Info Change"]
    BankChange --> Approval["Approval Tracking"]
```

Top navigation is a single persistent bar (desktop) collapsing to a bottom tab + drawer (mobile): **Dashboard · My Profile · My GHR · DR PLUS · E-Certificate · E-Statement · Gallery** as primary items; **Announcements, Notifications, Help Centre, FAQ, Contact Us** grouped under a secondary/utility cluster; **Avatar → Settings / Logout** at the far right.


---

## 4. Database Schema (Full Depth)

PostgreSQL, 3NF, UUID primary keys, soft-delete via `deleted_at`, all tables carry `created_at` / `updated_at`. Schema below is implementation-ready DDL.

```sql
-- ========== IDENTITY & ACCESS ==========

CREATE TABLE roles (
    role_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_name       VARCHAR(50) UNIQUE NOT NULL,
    description     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE permissions (
    permission_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    permission_key  VARCHAR(100) UNIQUE NOT NULL,
    description     TEXT
);

CREATE TABLE role_permissions (
    role_id         UUID NOT NULL REFERENCES roles(role_id) ON DELETE CASCADE,
    permission_id   UUID NOT NULL REFERENCES permissions(permission_id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE users (
    user_id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    identity_type       VARCHAR(10) NOT NULL CHECK (identity_type IN ('NRIC','PASSPORT')),
    identity_number_hash VARCHAR(255) NOT NULL UNIQUE,
    identity_number_enc TEXT NOT NULL,
    member_id           VARCHAR(30) UNIQUE NOT NULL,
    customer_number     VARCHAR(30) UNIQUE NOT NULL,
    password_hash       TEXT NOT NULL,
    role_id             UUID NOT NULL REFERENCES roles(role_id),
    status              VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    mfa_enabled          BOOLEAN NOT NULL DEFAULT false,
    failed_login_count  INT NOT NULL DEFAULT 0,
    locked_until         TIMESTAMPTZ,
    last_login_at        TIMESTAMPTZ,
    registration_date    TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at            TIMESTAMPTZ
);
CREATE INDEX idx_users_member_id ON users(member_id);

CREATE TABLE profiles (
    profile_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
    full_name         VARCHAR(150) NOT NULL,
    email             VARCHAR(150) NOT NULL,
    phone_number      VARCHAR(30) NOT NULL,
    home_address_line1 VARCHAR(255),
    home_address_line2 VARCHAR(255),
    city              VARCHAR(100),
    state             VARCHAR(100),
    postcode          VARCHAR(20),
    country            VARCHAR(100),
    avatar_url          TEXT,
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE bank_accounts (
    bank_account_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    bank_name           VARCHAR(150) NOT NULL,
    account_number_enc   TEXT NOT NULL,
    account_number_mask   VARCHAR(20) NOT NULL,
    status               VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    is_current           BOOLEAN NOT NULL DEFAULT false,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== DOCUMENTS & APPROVAL ==========

CREATE TABLE documents (
    document_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    document_type  VARCHAR(50) NOT NULL,
    file_url       TEXT NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    mime_type       VARCHAR(50) NOT NULL DEFAULT 'application/pdf',
    uploaded_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE approval_requests (
    approval_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    request_type     VARCHAR(50) NOT NULL DEFAULT 'BANK_INFO_CHANGE',
    bank_account_id   UUID REFERENCES bank_accounts(bank_account_id),
    document_id       UUID REFERENCES documents(document_id),
    status            VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    submitted_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    reviewed_by         UUID REFERENCES users(user_id),
    reviewed_at          TIMESTAMPTZ,
    admin_comments        TEXT,
    resolved_at            TIMESTAMPTZ
);
CREATE INDEX idx_approval_status ON approval_requests(status);

CREATE TABLE approval_history (
    history_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    approval_id    UUID NOT NULL REFERENCES approval_requests(approval_id) ON DELETE CASCADE,
    from_status    VARCHAR(20),
    to_status      VARCHAR(20) NOT NULL,
    changed_by     UUID REFERENCES users(user_id),
    comment        TEXT,
    changed_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== REWARDS DOMAIN ==========

CREATE TABLE ghr_accounts (
    ghr_account_id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    units_held      NUMERIC(18,4) NOT NULL DEFAULT 0,
    reward_balance   NUMERIC(18,2) NOT NULL DEFAULT 0,
    reward_status     VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    expiry_date         DATE,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE ghr_transactions (
    txn_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ghr_account_id  UUID NOT NULL REFERENCES ghr_accounts(ghr_account_id) ON DELETE CASCADE,
    txn_type        VARCHAR(30) NOT NULL,
    units_delta      NUMERIC(18,4) NOT NULL DEFAULT 0,
    amount             NUMERIC(18,2),
    running_balance     NUMERIC(18,2),
    txn_date              DATE NOT NULL,
    description             TEXT,
    created_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_ghr_txn_account_date ON ghr_transactions(ghr_account_id, txn_date DESC);

CREATE TABLE drplus_accounts (
    drplus_account_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id            UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    units_held         NUMERIC(18,4) NOT NULL DEFAULT 0,
    reward_status       VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE drplus_transactions (
    txn_id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    drplus_account_id  UUID NOT NULL REFERENCES drplus_accounts(drplus_account_id) ON DELETE CASCADE,
    txn_type           VARCHAR(30) NOT NULL,
    units_delta         NUMERIC(18,4) NOT NULL DEFAULT 0,
    amount                NUMERIC(18,2),
    txn_date               DATE NOT NULL,
    description               TEXT,
    created_at                 TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== CERTIFICATES & STATEMENTS ==========

CREATE TABLE certificates (
    certificate_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id            UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    certificate_number  VARCHAR(50) UNIQUE NOT NULL,
    issue_date            DATE NOT NULL,
    status                 VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    pdf_url                 TEXT NOT NULL,
    qr_payload_hash           VARCHAR(255) NOT NULL,
    digital_signature           TEXT NOT NULL,
    created_at                    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE statements (
    statement_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    period_start     DATE NOT NULL,
    period_end        DATE NOT NULL,
    pdf_url             TEXT NOT NULL,
    reward_summary       JSONB,
    certificate_summary    JSONB,
    closing_balance          NUMERIC(18,2),
    generated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_statements_user_period ON statements(user_id, period_start DESC);

-- ========== CONTENT: ANNOUNCEMENTS / GALLERY ==========

CREATE TABLE announcements (
    announcement_id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title             VARCHAR(200) NOT NULL,
    description         TEXT,
    banner_image_url      TEXT,
    priority                VARCHAR(10) NOT NULL DEFAULT 'NORMAL',
    publish_at                TIMESTAMPTZ NOT NULL,
    expire_at                   TIMESTAMPTZ,
    is_popup                      BOOLEAN NOT NULL DEFAULT false,
    created_by                      UUID REFERENCES users(user_id),
    created_at                        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE announcement_reads (
    user_id           UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    announcement_id   UUID NOT NULL REFERENCES announcements(announcement_id) ON DELETE CASCADE,
    read_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, announcement_id)
);

CREATE TABLE gallery_items (
    gallery_item_id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category          VARCHAR(30) NOT NULL,
    title              VARCHAR(200),
    image_url            TEXT NOT NULL,
    thumbnail_url          TEXT,
    published_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by                 UUID REFERENCES users(user_id)
);

-- ========== NOTIFICATIONS ==========

CREATE TABLE notifications (
    notification_id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    category            VARCHAR(30) NOT NULL,
    title                 VARCHAR(200) NOT NULL,
    body                    TEXT,
    is_read                   BOOLEAN NOT NULL DEFAULT false,
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read);

-- ========== SETTINGS / SESSIONS / SUPPORT ==========

CREATE TABLE user_settings (
    user_id             UUID PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    theme               VARCHAR(10) NOT NULL DEFAULT 'SYSTEM',
    language            VARCHAR(10) NOT NULL DEFAULT 'EN',
    email_notifications  BOOLEAN NOT NULL DEFAULT true,
    sms_notifications      BOOLEAN NOT NULL DEFAULT true,
    browser_notifications    BOOLEAN NOT NULL DEFAULT true,
    font_size                  VARCHAR(10) NOT NULL DEFAULT 'MEDIUM',
    high_contrast                BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE login_history (
    login_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    ip_address     INET,
    user_agent      TEXT,
    device_label      VARCHAR(100),
    success             BOOLEAN NOT NULL,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE refresh_tokens (
    token_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    token_hash     TEXT NOT NULL,
    device_label     VARCHAR(100),
    issued_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at           TIMESTAMPTZ NOT NULL,
    revoked_at             TIMESTAMPTZ
);

CREATE TABLE faq (
    faq_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category    VARCHAR(50),
    question     TEXT NOT NULL,
    answer          TEXT NOT NULL,
    sort_order         INT DEFAULT 0
);

CREATE TABLE support_tickets (
    ticket_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    subject         VARCHAR(200) NOT NULL,
    message           TEXT NOT NULL,
    status              VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    created_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== AUDIT ==========

CREATE TABLE audit_logs (
    audit_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id   UUID REFERENCES users(user_id),
    action           VARCHAR(100) NOT NULL,
    entity_type        VARCHAR(50),
    entity_id             UUID,
    before_state             JSONB,
    after_state                JSONB,
    ip_address                   INET,
    created_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
```

**Key relational decisions:**
- `identity_number` is split into `_hash` (unique index, used for login lookup) and `_enc` (reversible encryption for display/verification) — the raw NRIC/passport is never stored or indexed in plaintext.
- `bank_accounts` keeps history (`is_current` flag) rather than overwriting — a rejected or superseded account row is retained for audit.
- `approval_requests` references a `bank_account_id` in `PENDING` state; on approval, that row flips to `ACTIVE` and any prior `ACTIVE` row flips to `SUPERSEDED` in the same transaction.
- All monetary/unit columns use `NUMERIC`, never `FLOAT`.

---

## 5. Authentication & Security (Full Depth)

### 5.1 Login Flow

```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant FE as Next.js Frontend
    participant API as Auth Service
    participant DB as PostgreSQL
    participant OTP as SMS/OTP Gateway
    participant R as Redis

    U->>FE: Enter NRIC/Passport + Password
    FE->>API: POST /api/v1/auth/login
    API->>DB: Lookup identity_number_hash
    DB-->>API: user record
    API->>API: Verify Argon2id password hash
    alt Invalid credentials
        API->>DB: Increment failed_login_count
        API-->>FE: 401 Unauthorized
    else Valid credentials
        API->>R: Generate OTP, store with 5-min TTL
        API->>OTP: Send OTP via SMS
        API-->>FE: 200 { otpRequired: true, otpToken }
        FE->>U: Show OTP entry screen
        U->>FE: Enter OTP
        FE->>API: POST /api/v1/auth/otp/verify { otpToken, code }
        API->>R: Validate OTP (max 3 attempts)
        alt OTP valid
            API->>API: Issue JWT (15 min) + Refresh Token (7 days)
            API->>R: Store refresh token hash (allow-list)
            API->>DB: Insert login_history (success)
            API-->>FE: 200 { accessToken, refreshToken(HttpOnly cookie) }
            FE->>U: Redirect to Dashboard
        else OTP invalid/expired
            API->>DB: Insert login_history (failure)
            API-->>FE: 401 Invalid OTP
        end
    end
```

### 5.2 Token Strategy

| Token | Storage | Lifetime | Notes |
|---|---|---|---|
| Access (JWT) | Memory (React state / Zustand), never localStorage | 15 min | Signed RS256; carries `sub`, `role`, `memberId`, `permissions[]` |
| Refresh Token | HttpOnly, Secure, SameSite=Strict cookie | 7 days (sliding) | Opaque random token; hash stored in `refresh_tokens` table + Redis allow-list; rotated on every use (rotation + reuse detection) |
| OTP Token | Redis, keyed to login attempt | 5 min | One-time, max 3 verify attempts, then login must restart |
| Session Timeout | Enforced client + server | 20 min idle | Idle timer resets on API activity; on expiry, silent refresh attempted once, else forced logout |

### 5.3 Password & Account Policy
- Argon2id hashing (memory-hard; never MD5/SHA1/bcrypt-only).
- Minimum 10 characters, mixed case + digit + symbol, checked against a breached-password list (e.g. HaveIBeenPwned k-anonymity API) at registration/change time.
- Account lockout after 5 failed attempts → 15-minute lock, logged to `login_history` and surfaced in Settings → Recent Login History.
- MFA (OTP) is mandatory at login by default; Settings allows enabling an authenticator-app (TOTP) as a second MFA method in a later phase.

### 5.4 Authorization Model (RBAC)
- Every API endpoint declares required `permission_key`(s) (e.g. `profile.bank.approve`, `gallery.manage`).
- JWT embeds resolved `permissions[]` at issue time (computed from `role_permissions`); re-issued on refresh so revoked permissions take effect within one refresh cycle (≤15 min).
- Admin Portal enforces a second layer: route-level guard + server-side permission check on every mutating call (defense in depth — never trust the frontend claim alone).

### 5.5 OWASP Top 10 Controls Mapping

| OWASP Risk | Control |
|---|---|
| Broken Access Control | RBAC + server-side permission checks on every endpoint; row-level checks (`user_id` from JWT, never from request body) |
| Cryptographic Failures | TLS 1.2+ everywhere; AES-256 field-level encryption for NRIC/bank data; Argon2id for passwords |
| Injection | EF Core parameterized queries only; no raw SQL string concatenation; input validation via FluentValidation |
| Insecure Design | Approval workflow required for financial data changes by design, not by patch |
| Security Misconfiguration | Hardened headers (CSP, HSTS, X-Frame-Options); secrets in vault/env, never in repo |
| Vulnerable Components | Automated dependency scanning (Dependabot/Snyk) in CI |
| Auth Failures | MFA, lockout, refresh rotation, reuse detection as above |
| Data Integrity Failures | Digitally signed certificates; audit log with before/after JSON snapshots |
| Logging & Monitoring Failures | Centralized structured logs (Serilog → Seq/Elastic); alert on repeated auth failures |
| SSRF | Outbound calls (OTP/email/AI) restricted to an allow-list of external hosts |

---

## 6. My Profile & Bank Approval Workflow (Full Depth)

### 6.1 Field Behavior

| Field | Editable | On Change |
|---|---|---|
| Customer Name, NRIC, Member ID, Customer Number, Registration Date | No (read-only) | — |
| Email | Yes | Immediate update, confirmation email sent |
| Home Address | Yes | Immediate update |
| Phone Number | Yes | Immediate update, OTP re-verification of new number |
| Bank Name / Bank Account Number | Yes | **Requires document upload + Admin approval** — see 6.2 |

### 6.2 Bank Information Change — Approval Workflow

```mermaid
sequenceDiagram
    participant C as Customer
    participant FE as Frontend
    participant API as Profile Service
    participant ST as Object Storage
    participant DB as PostgreSQL
    participant AD as Admin (Compliance)
    participant N as Notification Service

    C->>FE: Submit new Bank Name/Account + upload PDF
    FE->>API: POST /api/v1/profile/bank-change (multipart)
    API->>API: Validate: PDF only, size ≤ configured max, virus scan
    API->>ST: Store document, get file_url
    API->>DB: Insert bank_accounts (status=PENDING, is_current=false)
    API->>DB: Insert documents
    API->>DB: Insert approval_requests (status=PENDING)
    API->>DB: Insert approval_history (PENDING)
    API->>N: Notify customer "Request submitted"
    API->>N: Notify Compliance queue "New approval pending"
    API-->>FE: 202 Accepted { approvalId, status: PENDING }
    FE-->>C: Show status = Pending in My Profile

    AD->>API: GET /api/v1/admin/approvals?status=PENDING
    AD->>API: Review document + details
    alt Approve
        AD->>API: POST /api/v1/admin/approvals/{id}/approve { comment }
        API->>DB: BEGIN TX
        API->>DB: bank_accounts SET status=ACTIVE, is_current=true (new)
        API->>DB: bank_accounts SET is_current=false, status=SUPERSEDED (old)
        API->>DB: approval_requests SET status=APPROVED
        API->>DB: INSERT approval_history (APPROVED)
        API->>DB: INSERT audit_logs (action=BANK_APPROVAL_APPROVE, before/after)
        API->>DB: COMMIT
        API->>N: Notify customer "Approved"
    else Reject
        AD->>API: POST /api/v1/admin/approvals/{id}/reject { comment }
        API->>DB: bank_accounts SET status=REJECTED
        API->>DB: approval_requests SET status=REJECTED
        API->>DB: INSERT approval_history (REJECTED)
        API->>DB: INSERT audit_logs
        API->>N: Notify customer "Rejected" + reason
    end
    FE-->>C: My Profile shows updated status + Admin Comments + full Approval History timeline
```

### 6.3 UI States (My Profile → Bank Info card)
- **No pending request:** shows current masked account (`•••• 1234`), "Update Bank Info" button.
- **Pending:** amber badge "Pending Review", submitted date, disabled edit until resolved (prevents duplicate concurrent requests — enforced server-side by a partial unique index on `approval_requests (user_id) WHERE status='PENDING'`).
- **Approved:** green badge, effective date.
- **Rejected:** red badge, admin comment shown inline, "Resubmit" CTA re-opens the form pre-filled.
- **Approval History** tab: reverse-chronological timeline sourced from `approval_history`.

### 6.4 Validation Rules
- PDF only (`application/pdf` MIME + magic-byte check, not just extension).
- Max size: configurable via `SystemSettings.maxUploadSizeMb` (default 5 MB).
- Bank account number: format-validated per selected bank (regex table), Luhn-style check where applicable.
- Rate limit: max 3 bank-change submissions per user per 30 days (configurable) to curb abuse.

---

## 7. My GHR Module (Full Depth)

### 7.1 Data Displayed
GHR Units · Reward Status · Reward Balance · Reward Expiry · Current Benefits · Reward Timeline · Purchase History · Certificate Status · full searchable/filterable/exportable Transaction History.

### 7.2 API Surface

```
GET  /api/v1/ghr/summary
     -> { unitsHeld, rewardBalance, rewardStatus, expiryDate, currentBenefits[] }

GET  /api/v1/ghr/transactions?page=1&pageSize=20&type=&dateFrom=&dateTo=&sort=txnDate:desc
     -> { items: [...], totalCount, page, pageSize }

GET  /api/v1/ghr/timeline
     -> chronological milestones: purchase, reward credits, certificate issuance, redemptions

GET  /api/v1/ghr/export?format=csv|pdf&dateFrom=&dateTo=
     -> signed download URL (generated server-side, expires in 10 min)
```

### 7.3 Transaction Table — Frontend Behavior
- Server-side pagination (never load full history client-side).
- Filters: transaction type (multi-select), date range, amount range.
- Search: free text against `description`.
- Export: CSV (raw rows) or PDF (formatted, branded) — both generated server-side to keep formatting/security consistent (no client-side sensitive-data assembly).
- Running balance column computed and stored at write-time (`running_balance`), not recalculated client-side, to avoid drift.

### 7.4 Reward Status State Machine

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> MATURED: reward cycle complete
    ACTIVE --> EXPIRED: expiry_date passed, unredeemed
    MATURED --> [*]: redeemed / paid out
    EXPIRED --> [*]
```

DR PLUS follows the same transaction/timeline/export pattern against its own tables (`drplus_accounts`, `drplus_transactions`), reusing the same UI components with a different data source — kept as a light-depth mirror of My GHR rather than re-specified in full here.

---

## 8. REST API Specification (Summary)

Base path: `/api/v1`. All responses JSON. Auth via `Authorization: Bearer <JWT>` except `/auth/*`. Pagination: `?page&pageSize`, response envelope `{ items, totalCount, page, pageSize }`. Errors follow RFC 7807 `application/problem+json`. Full Swagger/OpenAPI 3.1 doc generated from code annotations (Swashbuckle) — this table is the human-readable index of it.

| Domain | Endpoint | Method | Auth |
|---|---|---|---|
| Auth | `/auth/login` | POST | Public |
| Auth | `/auth/otp/verify` | POST | Public |
| Auth | `/auth/refresh` | POST | Refresh cookie |
| Auth | `/auth/logout` | POST | Bearer |
| Profile | `/profile` | GET / PATCH | Bearer |
| Profile | `/profile/bank-change` | POST | Bearer |
| Profile | `/profile/bank-change/{id}` | GET | Bearer |
| GHR | `/ghr/summary`, `/ghr/transactions`, `/ghr/timeline`, `/ghr/export` | GET | Bearer |
| DR PLUS | `/drplus/summary`, `/drplus/transactions`, `/drplus/export` | GET | Bearer |
| Certificates | `/certificates`, `/certificates/{id}`, `/certificates/{id}/download` | GET | Bearer |
| Statements | `/statements`, `/statements/{id}/download` | GET | Bearer |
| Announcements | `/announcements`, `/announcements/{id}/read` | GET / POST | Bearer |
| Gallery | `/gallery?category=` | GET | Bearer |
| Notifications | `/notifications`, `/notifications/{id}/read`, `/notifications/read-all` | GET / POST | Bearer |
| Settings | `/settings` | GET / PATCH | Bearer |
| Search | `/search?q=&scope=` | GET | Bearer |
| Support | `/support/tickets` | GET / POST | Bearer |
| AI Assistant | `/ai/chat` | POST (stream) | Bearer |
| Admin — Approvals | `/admin/approvals`, `/admin/approvals/{id}/approve`, `/admin/approvals/{id}/reject` | GET / POST | Bearer + `profile.bank.approve` |
| Admin — Customers | `/admin/customers`, `/admin/customers/{id}` | GET / PATCH | Bearer + `customer.manage` |
| Admin — Content | `/admin/announcements`, `/admin/gallery` (CRUD) | ALL | Bearer + `content.manage` |
| Admin — Rewards | `/admin/ghr`, `/admin/drplus` (CRUD/adjust) | ALL | Bearer + `rewards.manage` |
| Admin — Certificates/Statements | `/admin/certificates`, `/admin/statements` (issue/generate) | POST | Bearer + `docs.issue` |
| Admin — Audit | `/admin/audit-logs` | GET | Bearer + `audit.view` |
| Admin — RBAC | `/admin/roles`, `/admin/permissions` | ALL | Bearer + `rbac.manage` |
| Admin — Dashboard | `/admin/dashboard/stats` | GET | Bearer + admin role |

All list endpoints support `?search=&sort=field:dir&filter[...]=`. All mutating admin endpoints write an `audit_logs` row inside the same transaction as the mutation.

---

## 9. Remaining Modules — Blueprint Level

**E-Certificate:** view/download/print PDF; each cert embeds a QR code encoding a verification URL (`/verify/{certificateNumber}?h={qr_payload_hash}`) that resolves publicly to a status page (no login) confirming authenticity without exposing customer data — standard anti-counterfeiting pattern. PDF generation server-side (e.g. QuestPDF/wkhtmltopdf) with a digital signature over the payload hash.

**E-Statement:** monthly, auto-generated by a scheduled job (`Statement Service`) aggregating `ghr_transactions` + `drplus_transactions` + certificate issuance for the period; stored once generated (immutable) rather than computed on read, so historical statements never change retroactively.

**Gallery:** masonry grid, category filter, lazy-loaded via intersection observer, thumbnail + full-res pair per item to keep initial payload light.

**Notifications:** real-time badge via polling (Phase 1) or WebSocket/SSE (Phase 2); category filter chips; "mark all read" bulk action.

**Settings:** appearance/language/security/privacy/accessibility panels as specified in the brief, all persisted to `user_settings`; "Download Personal Data" triggers an async export job (GDPR/PDPA-style data portability) emailed as a secure link.

**AI Assistant:** RAG-style gateway — user query → retrieve relevant FAQ/announcement/product docs via embeddings → LLM composes answer with function-calling to portal actions (e.g. "show my latest certificate" → calls `/certificates?limit=1` and renders inline). Scoped strictly to the authenticated user's own data; never allowed to call admin endpoints.

**Admin Portal:** mirrors customer-facing data model with elevated CRUD + approval + analytics screens; built as a separate Next.js app sharing the design system package, deployed on a separate subdomain with its own WAF rules and mandatory MFA for all admin roles.

---

## 10. Deployment & Environments

| Env | Frontend | Backend | DB |
|---|---|---|---|
| Local | `next dev` | `dotnet watch` | Supabase local / Docker Postgres |
| Staging | Vercel/Netlify preview | Azure App Service / Fly.io | Supabase (staging project) |
| Production | Vercel (Next.js) behind CDN | Azure App Service (containerized) + autoscale | Supabase (production project, PITR backups enabled) |

Secrets (DB connection string, JWT signing key, encryption keys, SMS/email/LLM API keys) live in environment variables injected by the hosting platform's secret manager — never committed to source control. CI runs lint → type-check → unit tests → dependency vulnerability scan → build → deploy-to-staging → manual promote-to-prod gate.

---

## 11. Roadmap for Subsequent Passes

This document intentionally front-loaded **Auth, My Profile + Approval, My GHR, and the data/API foundation** at production depth, since every other module depends on them (identity, RBAC, and the transaction/export pattern are reused everywhere). Suggested next passes, each independently deep-divable:

1. **Certificate + Statement generation** — PDF templates, QR/signature implementation detail, scheduled job design.
2. **Admin Portal** — full screen-by-screen spec + analytics/chart definitions.
3. **Frontend component library** — actual Shadcn/UI + Tailwind theme tokens, page-level React scaffolding.
4. **AI Assistant** — retrieval pipeline, function-calling tool schema, guardrails.
5. **Notifications real-time layer + Settings/Privacy data-export job.**

Let me know which of these to take deep next, or if you'd like the working code scaffold (folder structure + starter repo) built from this design.
