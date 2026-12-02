# Smart Contracts — Campus Blockchain Community Chat

Seluruh smart contract ditulis dalam Solidity `^0.8.24` menggunakan OpenZeppelin v5 dan dideploy ke **Ethereum Sepolia Testnet** (`chainId: 11155111`).

## Deployed Contracts (Sepolia Testnet)

| Contract | Address |
|---|---|
| `CampusCoin` (CSIT) | `0xF8Bde372e79641fa17B20eEb85aD05cc2dBC157B` |
| `RewardManager` | `0x032f30FCB57Cd3792dBEbDd486610Cc4aA59b0A8` |
| `Whitelist` | `0x061AFC3FBd0dDbec499BAdE43D2a12273e1CF7CC` |

---

## 1. `CampusCoin.sol` (ERC-20 Token)
- **Nama / Simbol:** `Campus Informatika Token` (`CSIT`), `18` desimal.
- **Max Supply:** `10,000,000 CSIT`.
- **Roles (`AccessControl`):**
  - `MINTER_ROLE`: Diberikan ke `RewardManager` untuk `mint()` saat user claim reward dan `burn()`.
  - `PAUSER_ROLE`: Dapat memanggil `pause()` / `unpause()` transfer token.

## 2. `Whitelist.sol` (Access Control Mahasiswa)
- Mengelola daftar wallet mahasiswa Teknik Informatika beserta NIM (1 wallet = 1 NIM).
- **Fungsi Utama:**
  - `addToWhitelist(address wallet, string nim)` (`onlyRole(ADMIN_ROLE)`) — emit `Whitelisted(wallet, nim)`.
  - `removeFromWhitelist(address wallet)` (`onlyRole(ADMIN_ROLE)`) — emit `WhitelistRemoved(wallet, nim)`.
  - `isWhitelisted(address wallet) -> bool`
  - `getStudentInfo(address wallet) -> StudentInfo`

## 3. `RewardManager.sol` (Reward Distribution & Anti-Farming)
- **Reward Matrix:**
  - `PostQuestion`: `5 CSIT`, cooldown 10 menit, maks 5x/hari.
  - `PostAnswer`: `10 CSIT`, cooldown 10 menit, maks 10x/hari.
  - `ReceiveLike`: `2 CSIT`, tanpa cooldown, maks 25x/hari.
  - `BestAnswerSelected`: `20 CSIT`, tanpa cooldown, tanpa batas harian.
  - `PostComment`: `1 CSIT`, cooldown 5 menit, maks 20x/hari.
  - `SharePost`: `1 CSIT`, cooldown 30 menit, maks 5x/hari.
- **Fungsi Utama:**
  - `rewardContribution(address recipient, ActionType action, bytes32 contentId)` (`onlyRole(BACKEND_ROLE)`)
  - `claimDailyRewards(address user)` — me-mint saldo unclaimed ke wallet user.
  - `getRewardBalance(address user) -> uint256`
  - `getDailyStats(address user, uint256 date) -> DailyStats`
