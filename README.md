# SprintFlow AI 🚀
> **Autonomous Agile Project Lifecycle & AI-Powered Sprint Intelligence Platform**

[![Production Status](https://img.shields.io/badge/Production-Live-emerald?style=for-the-badge)](https://www.sprintflowai.site)
[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python_3.11-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%2B_pgvector-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com)
[![Railway](https://img.shields.io/badge/Railway-Cloud_Backend-0B0D0E?style=for-the-badge&logo=railway)](https://railway.app)
[![Vercel](https://img.shields.io/badge/Vercel-Edge_Frontend-000000?style=for-the-badge&logo=vercel)](https://vercel.com)

---

## 🌐 Live Deployments

- **Production Frontend**: [https://www.sprintflowai.site](https://www.sprintflowai.site)
- **Production API Backend**: [https://sprint-flow-ai-production.up.railway.app](https://sprint-flow-ai-production.up.railway.app/health)
- **Autonomous AI Engine**: [https://sprintflow-ai-engine-production.up.railway.app](https://sprintflow-ai-engine-production.up.railway.app/health)
- **Database & Auth**: [Supabase Cloud PostgreSQL](https://jrdwyezdihqmaatlwlzl.supabase.co)

---

## 🏗️ Architecture & Project Structure

SprintFlow AI is organized as a clean enterprise monorepo:

```
SprintFlow-AI/
├── frontend/             # Next.js 16 (App Router), React 19, Tailwind CSS v4, Lucide Icons
├── backend/              # Node.js, Express, TypeScript, Supabase REST & Auth Service
├── ai-engine/            # Python 3.11, FastAPI, 5 Multi-Agent System (LangGraph, Gemini 2.5)
├── supabase/             # PostgreSQL migrations, RLS policies, triggers & seed scripts
├── railway.toml          # Railway Cloud Infrastructure specification
└── README.md             # Architecture overview and setup guide
```

---

## 👥 Enterprise 4-Tier Hierarchy & Role Matrix

1. **Platform Admin**: System oversight, AI orchestration diagnostics, and cross-workspace governance.
2. **Project Manager**: Project allocation, resource planning, sprint milestones, and granting client portal access.
3. **Team Leader**: Architecture reviews, technical tasks delegation, and code quality monitoring.
4. **Team Members**: Developers and QA engineers executing backlog tasks, test automation, and PR signoffs.
5. **Client Stakeholder**: Milestone sign-offs, deliverable approvals, and change request submissions via dedicated executive portal.

---

## 🛠️ Local Development Quickstart

### Prerequisites
- Node.js >= 20.x
- Python >= 3.11
- npm / pnpm

### 1. Frontend Setup
```bash
cd frontend
npm install
npm run dev
# Running at http://localhost:3000
```

### 2. Backend Setup
```bash
cd backend
npm install
npm run dev
# Running at http://localhost:5000
```

### 3. AI Engine Setup
```bash
cd ai-engine
python -m venv .venv
source .venv/bin/activate  # or .venv\Scripts\activate on Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
# Running at http://localhost:8000
```

---

## 📄 License
SprintFlow AI is engineered as an advanced enterprise project lifecycle platform. All rights reserved.

