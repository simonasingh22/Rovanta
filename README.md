# Rovanta — Deployment & Release Readiness Platform

**Plan confidently. Release reliably.**

Rovanta is a MERN-stack deployment management platform designed to help development teams organize projects, track deployments across environments, and assess release readiness through structured verification checks. It aims to make deployment progress more visible, organized, and reliable.

> **Current status:** Initial project architecture and database foundation (Phases 1–2).

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Language:** JavaScript (ES6+)

## Project Structure

```text
rovanta/
├── client/          # React frontend
├── server/          # Express backend
│   ├── config/      # Database configuration
│   ├── models/      # Mongoose schemas
│   └── ...
└── README.md
```

*Structure reflects the initial architecture; additional modules will be introduced as development progresses.*

## Database Foundation

The initial database layer is designed around three core entities:

- **Project:** Stores project-level information.
- **Deployment:** Represents deployment records and their associated environments.
- **ReleaseReadiness:** Stores release verification checklist information.

## Development Roadmap

- [x] Phase 1 — Project inspection and architecture setup
- [x] Phase 2 — MongoDB connection and initial data models
- [ ] Phase 3 — Backend APIs, validation, and error handling
- [ ] Phase 4 — Backend testing and API verification
- [ ] Phase 5 — React application foundation
- [ ] Phase 6 — Deployment management interface
- [ ] Phase 7 — Release Readiness Analyzer
- [ ] Phase 8 — Dashboard and responsive UI
- [ ] Phase 9 — End-to-end verification and production builds
- [ ] Phase 10 — Documentation and submission preparation

## Getting Started

Prerequisites: Node.js, npm, and MongoDB.

```bash
git clone https://github.com/simonasingh22/rovanta-deployment-platform.git
cd rovanta-deployment-platform
```

Configuration and startup instructions will be added as the application becomes runnable.

## Engineering Focus

- Modular and maintainable project architecture
- Clear separation of application responsibilities
- Structured MongoDB data modelling
- Environment-based configuration
- Validation, error handling, and testing as development progresses

---

**Built with React, Node.js, Express.js, and MongoDB.**
