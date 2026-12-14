# CLAIMRADAR AI
### Vendor Return Claim Recovery Control Tower
> **"Never Let Recoverable Money Expire."**

---

## 1. Project Overview & The Business Problem
E-commerce sellers lose millions in recoverable capital each year due to vendor-fault returns (manufacturing flaws, wrong shipments, missing components, inbound carrier transit breaks). While commercial master vendor agreements guarantee compensation, **sellers forfeit up to 34% of eligible recoveries simply because claims are missed before portal SLA deadlines expire**.

**CLAIMRADAR AI** solves this operational leakage by delivering a real-time, second-by-second **Recovery Control Tower**:
$$\text{DETECT THE CLAIM} \longrightarrow \text{VERIFY IT} \longrightarrow \text{PRIORITIZE IT} \longrightarrow \text{ALERT THE TEAM} \longrightarrow \text{RECOVER THE MONEY}$$

---

## 2. Core Features & Capabilities

- **Real-Time Deadline Engine**: Live countdown (`02h 14m 32s`) calculating statutory portal windows across dynamic states: `SAFE` (>72h), `AT RISK` (24–72h), `EXPIRING` (<24h), `CRITICAL` (<6h), and `LAPSED`.
- **Transparent AI Priority Engine**: Explainable 0–100 score breakdown evaluating:
  $$\text{Score} = \text{Value Impact}\,(35) + \text{Deadline Urgency}\,(35) + \text{Evidence Readiness}\,(15) + \text{Vendor Risk}\,(15)$$
- **Action Required Queue**: Auto-triaged high-urgency claim radar preventing imminent write-offs.
- **Statutory Claim Package Generator**: 1-click verified claim dossiers with attached invoices, hub GRNs, photo scans, courier PODs, and legal filing notices.
- **Full Operational Lifecycle**: Raise claims, escalate non-responsive vendors, and record settlements directly updating recoverable capital.
- **Natural Language Analytics ("Ask ClaimRadar")**: Instant query responses for leakage, expiry schedules, category exposure, and vendor rankings.
- **Interactive Presentation Demo Suite**: Live time-warp clock accelerator ($1\times, 10\times, 60\times$) and guided 11-step judge walkthrough.
- **Batch CSV Ingestion & Export**: Robust CSV parser with row-level validation, preview staging, and priority indexing.

---

## 3. Pre-Seeded Scenarios Tested

| Scenario | Claim ID | Value | Deadline Status | Priority | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **A (Critical)** | `CLM-1042` | ₹18,500 | ~2h Remaining | **CRITICAL (91)** | 55" OLED Display manufacturing fault with 5/5 complete evidence. |
| **B (At Risk)** | `CLM-1043` | ₹7,200 | ~34h Remaining | **HIGH (58)** | Dual-HEPA Air Purifier defect awaiting warranty notice. |
| **C (Safe)** | `CLM-1044` | ₹12,800 | 4 Days Remaining | **MEDIUM (41)** | Noise-Cancelling Headset inbound arrival damage. |
| **D (Lapsed)** | `CLM-1010` | ₹42,000 | Expired | **LOW (0)** | Historical write-off contributing to verified lost leakage. |
| **E (High-Value / Low Urgency)** | `CLM-1055` | ₹65,000 | 10 Days Away | **HIGH (62)** | High capital but 10 days remaining; proves system does not blindly over-prioritize value over urgency. |
| **F (Low-Value / Urgent)** | `CLM-1056` | ₹2,000 | 20 Mins Away | **HIGH (61)** | Low capital boosted to high triage due to imminent 20-minute SLA expiration. |

---

## 4. Architecture & Tech Stack

```text
claimradar/
├── server/
│   ├── types.ts          # Core Domain Entities & Schemas
│   ├── scoring.ts        # Transparent Priority Scoring Engine
│   ├── db.ts             # In-memory Reactive Data Store & Clock
│   ├── routes.ts         # REST API Endpoints (/api/*)
│   ├── aiService.ts      # Ask ClaimRadar Natural Language Intelligence
│   └── data/seedData.ts  # 55+ Seeded Returns, Vendors, Alerts
├── src/
│   ├── components/       # MetricCard, Countdown, RadarLogo, Modals
│   ├── pages/            # Control Tower, Claims, Workspace, Analytics
│   ├── context/          # DemoContext (Time Accelerator) & AuthContext
│   └── services/api.ts   # Client API SDK
└── server.ts             # Express & Vite Full-Stack Entry Point
```

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Recharts.
- **Backend**: Node.js, Express, TypeScript (`tsx`).
- **Data Persistence**: In-memory database with reactive re-indexing, simulated clock warp, and CSV manifest import.
- **Authentication**: Stateful demo session with profile switching.

---

## 5. Demo Credentials

- **Email**: `demo@claimradar.ai`
- **Password**: `demo123`
- *Or click "Instant One-Click Demo Sign In" on the login screen.*

---

## 6. Development & Deployment

```bash
# Install dependencies
npm install

# Run full-stack dev server (Port 3000)
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

---

## 7. Project Team

- **Harman Sadhwani** — Team Head & Systems Architect
- **Vaishnavi Shrivastava** — Human Resources & Project Coordinator
- **Rishabh Kumar Gond** — Data Analyst & Financial Modeling
- **Rohit Diwaker** — Front-End Developer & UI Engineering
