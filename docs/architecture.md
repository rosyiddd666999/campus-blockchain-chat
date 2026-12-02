# Arsitektur Sistem — Campus Blockchain Community Chat (ICP)

## Ringkasan Arsitektur

Platform ini menggabungkan aplikasi web modern (Next.js App Router), backend REST + WebSocket (Express + Socket.io + Prisma + Redis), dan smart contracts Solidity di Ethereum Sepolia Testnet.

```mermaid
flowchart LR
    User["Mahasiswa (Browser + MetaMask)"] --> FE["Frontend (Next.js 16 + wagmi + TanStack Query)"]
    FE -->|"REST API + SIWE JWT"| BE["Backend API (Express + TypeScript)"]
    FE -->|"WebSocket (JWT Auth)"| Socket["Socket.io Realtime Chat & Notifications"]
    BE --> PG["PostgreSQL (Prisma ORM)"]
    BE --> Redis["Redis (SIWE Nonce & Rate Limit)"]
    BE -->|"viem WalletClient (BACKEND_ROLE / ADMIN_ROLE)"| Chain["Sepolia Testnet Contracts"]
    Chain -->|"Watch Events"| Listener["On-Chain Event Listener"]
    Listener --> PG
```

## Alur Utama

1. **Autentikasi Web3 (SIWE):**
   - Frontend meminta nonce ke `POST /api/auth/nonce` (disimpan di Redis selama 5 menit).
   - User menandatangani pesan EIP-4361 menggunakan MetaMask (`personal_sign`).
   - Backend memverifikasi signature di `POST /api/auth/verify`, menyinkronkan status `Whitelist.isWhitelisted()` dari on-chain, dan menerbitkan JWT.
2. **Q&A & Distribusi Reward On-Chain:**
   - Saat user terverifikasi membuat pertanyaan, jawaban, komentar, like, atau memilih Best Answer, backend menyimpan data di PostgreSQL lalu memanggil `RewardManager.rewardContribution()` via `viem`.
   - `RewardHistory` dicatat ke database dan notifikasi dikirim real-time lewat Socket.io (`reward_received`).
   - User dapat mengklaim saldo unclaimed melalui `POST /api/rewards/claim` yang memanggil `RewardManager.claimDailyRewards()`, memicu `CampusCoin.mint()`.
3. **Realtime Chat:**
   - Socket.io memvalidasi JWT (`id` / `sub`) dan mendukung room `general`, `angkatan:{year}`, serta `question:{postId}` dengan cooldown anti-spam 3 detik.
