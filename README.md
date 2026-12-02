# Campus Blockchain Community Chat (ICP)

Platform komunitas tanya-jawab (Q&A) dan realtime chat untuk mahasiswa Teknik Informatika dengan sistem reward token ERC-20 **CSIT** (`CampusCoin`) di **Ethereum Sepolia Testnet**.

## Struktur Proyek

```
campus-blockchain-chat/
├── contracts/          # Solidity Smart Contracts (Hardhat + OpenZeppelin v5)
├── backend/            # Express + TypeScript + Prisma (PostgreSQL) + Redis + Socket.io + viem
├── frontend/           # Next.js 16 (App Router) + React 19 + wagmi + RainbowKit + Tailwind v4
├── docs/               # Dokumentasi arsitektur, smart contract, dan API reference
├── anti-slop/          # Arsip audit UI/aksesibilitas
├── DESIGN.md           # Arah desain, palet WCAG AA, dan dials visual
└── docker-compose.yml  # PostgreSQL 16 + Redis 7 untuk development lokal
```

## Prasyarat

- Node.js `>= 20` & npm `>= 10`
- Docker & Docker Compose (untuk PostgreSQL 16 dan Redis 7 lokal)
- MetaMask (network Sepolia Testnet)

## Instalasi & Menjalankan Lokal

### 1. Jalankan Database & Redis
```bash
docker compose up -d
```

### 2. Smart Contracts
```bash
cd contracts
cp .env.example .env   # Opsional untuk deploy/verify Sepolia
npm install
npx hardhat compile
npx hardhat test
```

### 3. Backend
```bash
cd backend
cp .env.example .env   # Lengkapi DATABASE_URL, REDIS_URL, JWT_SECRET, Sepolia RPC & contract addresses
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev            # Berjalan di http://localhost:4000
```

### 4. Frontend
```bash
cd frontend
cp .env.local.example .env.local   # Lengkapi NEXT_PUBLIC_* contract addresses & API URL
npm install
npm run dev            # Berjalan di http://localhost:3000
```

## Testing & Verifikasi

```bash
# Smart Contracts (37 unit tests)
cd contracts && npx hardhat test

# Backend (typecheck + Vitest + build)
cd backend && npx tsc --noEmit && npm test && npm run build

# Frontend (lint + typecheck + production build)
cd frontend && npm run lint && npx tsc --noEmit && npm run build
```

## Dokumentasi

- [Arah Desain & Token WCAG AA](DESIGN.md)
- [Arsitektur Sistem](docs/architecture.md)
- [Spesifikasi Smart Contracts](docs/smart-contracts.md)
- [API Reference](docs/api-reference.md)
- [Audit UI Antislop](anti-slop/audit-001-2026-12-02.md)
