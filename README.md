# NimbusLab — IaaS VM Placement, Scheduling & Billing Console

NimbusLab is a full-stack serverless cloud lab portal (**25VA302 — Problem 1**) that simulates a 4-host physical cluster with CPU overcommit, VM lifecycle management, live migration, and event-log–based billing.

## Live Deployments
- **Frontend:** https://nimbus-lab-frontend.vercel.app
- **Backend API:** https://nimbuslab-backend.vercel.app
- **Health Check:** https://nimbuslab-backend.vercel.app/health

## Core Features
- **4-Host Cluster:** 16 physical cores per host, **1.5x CPU overcommit (24 vCPU)**, and 32 GB non-overcommitted RAM.
- **Scheduling Policies:** Runtime switching between **`BEST_FIT`** and **`FIRST_FIT`** with exact rejection reasons when capacity is insufficient.
- **VM Lifecycle:** Provision, Stop (frees host capacity), Start (auto-migrates if the original host is full, or rejects with reason), Admin Live Migration, and Terminate.
- **Event-Log Billing:** Computes charges strictly from `RUNNING` intervals in `EventLog` (`₹3 / vCPU-hr` and `₹0.50 / GB-hr`).
- **Role-Based Access:** Admin manages cross-tenant resources, policies, and migrations; Tenants see only their own `tenantKey` resources.

## Tech Stack
Node.js · Express · Mongoose · MongoDB Atlas · Vercel Serverless Functions · Vanilla HTML/CSS/JS

## Environment Variables (`Backend`)
- `MONGODB_URI` — MongoDB Atlas connection string
- `ROLL_NO` — `2500321540015`
- `COMMIT_SHA` — Optional (falls back to `VERCEL_GIT_COMMIT_SHA`)

## Demo Access
Evaluator demo credentials are available inside the **Demo Accounts** toggle on the sign-in screen.
