import { describe, it, expect, vi, beforeEach } from "vitest";
import express from "express";
import request from "supertest";
import jwt from "jsonwebtoken";

// Mock Prisma, Redis, and Blockchain services before importing routes
vi.mock("../config/database", () => ({
  prisma: {
    user: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
    },
    post: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
    answer: { count: vi.fn(), deleteMany: vi.fn() },
    comment: { count: vi.fn(), deleteMany: vi.fn() },
    like: { deleteMany: vi.fn() },
    rewardHistory: {
      count: vi.fn(),
      aggregate: vi.fn(),
      findMany: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock("../config/redis", () => ({
  redis: {
    set: vi.fn().mockResolvedValue("OK"),
    get: vi.fn().mockResolvedValue("valid"),
    del: vi.fn().mockResolvedValue(1),
    incr: vi.fn().mockResolvedValue(1),
    expire: vi.fn().mockResolvedValue(1),
  },
}));

vi.mock("../services/blockchain", () => ({
  isWhitelisted: vi.fn().mockResolvedValue(true),
  getOnChainBalance: vi.fn().mockResolvedValue(0n),
  getUnclaimedBalance: vi.fn().mockResolvedValue(0n),
  getDailyStatsOnChain: vi.fn().mockResolvedValue(null),
  addToWhitelistOnChain: vi.fn().mockResolvedValue("0xmocktxhash"),
  removeFromWhitelistOnChain: vi.fn().mockResolvedValue("0xmocktxhash"),
  triggerReward: vi.fn().mockResolvedValue("0xmocktxhash"),
  claimRewardsOnChain: vi.fn().mockResolvedValue("0xmocktxhash"),
  WhitelistABI: [],
}));

import { prisma } from "../config/database";
import authRouter from "../routes/auth";
import postsRouter from "../routes/posts";
import leaderboardRouter from "../routes/leaderboard";
import adminRouter from "../routes/admin";
import { isValidRoomId } from "../services/notification";
import { ActionMapping } from "../services/reward";

function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRouter);
  app.use("/api/posts", postsRouter);
  app.use("/api/leaderboard", leaderboardRouter);
  app.use("/api/admin", adminRouter);
  app.get("/api/health", (_req, res) => {
    res.json({ success: true, data: { status: "ok" } });
  });
  return app;
}

describe("Backend API & Services", () => {
  const app = createTestApp();
  const jwtSecret = process.env.JWT_SECRET ?? "super-secret-jwt-key-min-32-chars-for-safety-and-compliance";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/health returns 200 ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("ok");
  });

  it("POST /api/auth/nonce returns generated nonce", async () => {
    const res = await request(app).post("/api/auth/nonce").send({});
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.data.nonce).toBe("string");
    expect(res.body.data.nonce.length).toBeGreaterThan(5);
  });

  it("POST /api/auth/register rejects invalid walletAddress", async () => {
    const res = await request(app).post("/api/auth/register").send({
      nim: "2201010001",
      walletAddress: "not-an-address",
      name: "Alice",
      angkatan: 2022,
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("GET /api/posts returns paginated list with txHash", async () => {
    (prisma.post.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([
      {
        id: "post-1",
        title: "Test Question",
        body: "Body content",
        tags: ["solidity"],
        author: { id: "u1", name: "Alice", walletAddress: "0x1234" },
        txHash: "0xabc",
        bestAnswer: null,
        _count: { answers: 1, comments: 0, likes: 2 },
        createdAt: new Date("2026-06-01T00:00:00Z"),
      },
    ]);
    (prisma.post.count as ReturnType<typeof vi.fn>).mockResolvedValue(1);

    const res = await request(app).get("/api/posts");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.posts).toHaveLength(1);
    expect(res.body.data.posts[0].txHash).toBe("0xabc");
  });

  it("DELETE /api/posts/:id rejects unauthenticated requests", async () => {
    const res = await request(app).delete("/api/posts/post-1");
    expect(res.status).toBe(401);
  });

  it("DELETE /api/posts/:id forbids non-author", async () => {
    const token = jwt.sign({ id: "user-2", walletAddress: "0x2222", nim: "123" }, jwtSecret);
    (prisma.post.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: "post-1",
      authorId: "user-1",
      answers: [],
    });

    const res = await request(app)
      .delete("/api/posts/post-1")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it("GET /api/leaderboard returns sorted entries", async () => {
    (prisma.user.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([
      {
        id: "u1",
        name: "Alice",
        nim: "101",
        angkatan: 2022,
        walletAddress: "0x111",
        rewards: [{ amount: 5 }],
      },
      {
        id: "u2",
        name: "Bob",
        nim: "102",
        angkatan: 2023,
        walletAddress: "0x222",
        rewards: [{ amount: 20 }],
      },
    ]);

    const res = await request(app).get("/api/leaderboard");
    expect(res.status).toBe(200);
    expect(res.body.data[0].name).toBe("Bob");
    expect(res.body.data[0].balance).toBe(20);
  });

  it("GET /api/admin/stats rejects unauthenticated requests", async () => {
    const res = await request(app).get("/api/admin/stats");
    expect(res.status).toBe(401);
  });

  it("validates chat room IDs and reward action mapping", () => {
    expect(isValidRoomId("general")).toBe(true);
    expect(isValidRoomId("angkatan:2023")).toBe(true);
    expect(isValidRoomId("question:abc-123")).toBe(true);
    expect(isValidRoomId("invalid room")).toBe(false);

    expect(ActionMapping.PostQuestion.amount).toBe(5);
    expect(ActionMapping.PostAnswer.amount).toBe(10);
    expect(ActionMapping.BestAnswerSelected.amount).toBe(20);
  });
});
