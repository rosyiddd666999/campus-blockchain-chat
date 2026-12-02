"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import { useQuery } from "@tanstack/react-query";
import { Search, RefreshCw, AlertCircle, HelpCircle } from "lucide-react";
import { postsApi, type PaginatedPosts } from "@/lib/api";
import { QuestionCard } from "@/components/posts/QuestionCard";

type SortBy = "newest" | "likes" | "unanswered";

const REWARD_SPEC = [
  { action: "Ajukan Pertanyaan", amount: "+5 CSIT" },
  { action: "Berikan Jawaban", amount: "+10 CSIT" },
  { action: "Jawaban Terbaik", amount: "+20 CSIT" },
  { action: "Like Diterima", amount: "+2 CSIT" },
  { action: "Komentar Diskusi", amount: "+1 CSIT" },
] as const;

function usePosts(search: string, tag: string | null, page: number, address?: string) {
  return useQuery({
    queryKey: ["posts", { search, tag, page, address }],
    queryFn: () =>
      postsApi.list(
        {
          page,
          ...(search ? { search } : {}),
          ...(tag ? { tag } : {}),
        },
        address
      ),
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
}

function sortPosts(posts: PaginatedPosts["posts"], sortBy: SortBy) {
  return [...posts].sort((a, b) => {
    if (sortBy === "newest") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === "likes") return b.likesCount - a.likesCount;
    if (sortBy === "unanswered") return a.answersCount - b.answersCount;
    return 0;
  });
}

function ThreadRowSkeleton() {
  return (
    <div className="p-5 sm:px-6 flex flex-col md:flex-row gap-4 md:gap-6">
      <div className="flex md:flex-col gap-2.5 md:w-32 shrink-0">
        <div className="skeleton h-9 w-24 md:w-full" />
        <div className="skeleton h-11 w-24 md:w-full" />
      </div>
      <div className="flex-1 space-y-2.5">
        <div className="skeleton h-3.5 w-40" />
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-4 w-full" />
        <div className="flex gap-2 pt-1">
          <div className="skeleton h-7 w-16" />
          <div className="skeleton h-7 w-20" />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { address } = useAccount();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebounced] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortBy>("newest");
  const [page, setPage] = useState(1);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => setDebounced(value), 400);
  };

  const handleTagToggle = (tag: string | null) => {
    setPage(1);
    setSelectedTag((prev) => (prev === tag ? null : tag));
  };

  const { data, isLoading, isError, refetch } = usePosts(
    debouncedSearch,
    selectedTag,
    page,
    address
  );

  const posts = data?.posts ?? [];
  const pagination = data?.pagination;
  const allTags = Array.from(new Set(posts.flatMap((p) => p.tags)));
  const sorted = sortPosts(posts, sortBy);

  return (
    <div className="space-y-8">
      {/* Asymmetric Editorial Masthead + On-Chain Reward Ledger */}
      <section
        aria-labelledby="masthead-title"
        className="rounded-xl border border-border bg-card p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <h1
              id="masthead-title"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground leading-tight"
            >
              Forum Diskusi Informatika dengan Bukti Kontribusi On-Chain.
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
              Ajukan pertanyaan teknis, bantu rekan sejurusan, dan kumpulkan token CSIT yang tercatat langsung di jaringan Sepolia Testnet.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                href="/ask"
                className="min-h-11 inline-flex items-center justify-center rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground px-5 py-2.5 text-sm font-bold transition-colors"
              >
                Ajukan Pertanyaan
              </Link>
              <Link
                href="/leaderboard"
                className="min-h-11 inline-flex items-center justify-center rounded-lg border border-border bg-card hover:bg-secondary text-foreground px-4 py-2.5 text-sm font-semibold transition-colors"
              >
                Lihat Peringkat
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-lg border border-border bg-background/70 p-4">
            <div className="flex items-center justify-between border-b border-border pb-2.5 mb-2">
              <h2 className="text-xs font-bold text-foreground">
                Skema Reward Kontrak
              </h2>
              <span className="text-[11px] font-mono text-muted-foreground">
                RewardManager.sol
              </span>
            </div>
            <dl className="divide-y divide-border/70 text-xs">
              {REWARD_SPEC.map((item) => (
                <div
                  key={item.action}
                  className="flex items-center justify-between py-2"
                >
                  <dt className="text-muted-foreground font-medium">
                    {item.action}
                  </dt>
                  <dd className="csit-amount font-mono font-bold text-accent-ink">
                    {item.amount}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Discussion Stream Section */}
      <section aria-label="Daftar diskusi" className="space-y-4">
        {/* Controls Toolbar */}
        <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
          <div
            role="tablist"
            aria-label="Urutkan diskusi"
            className="inline-flex rounded-lg border border-border bg-card p-1 self-start overflow-x-auto max-w-full"
          >
            {(
              [
                { key: "newest" as const, label: "Terbaru" },
                { key: "likes" as const, label: "Populer" },
                { key: "unanswered" as const, label: "Belum Terjawab" },
              ] as const
            ).map(({ key, label }) => {
              const selected = sortBy === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSortBy(key)}
                  className={`min-h-10 rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-80">
            <label htmlFor="feed-search" className="sr-only">
              Cari pertanyaan diskusi
            </label>
            <Search
              className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="feed-search"
              type="search"
              placeholder="Cari judul atau isi pertanyaan..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="min-h-11 w-full rounded-lg border border-border bg-card pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </div>
        </div>

        {/* Topic Filter Bar (shown only when tags exist) */}
        {(allTags.length > 0 || selectedTag) && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground mr-1">
              Topik:
            </span>
            {allTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleTagToggle(tag)}
                  className={`min-h-9 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-secondary"
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
            {selectedTag && (
              <button
                type="button"
                onClick={() => handleTagToggle(null)}
                className="min-h-9 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/15 transition-colors"
              >
                Reset filter
              </button>
            )}
          </div>
        )}

        {/* Stream Container */}
        <div className="rounded-xl border border-border bg-card divide-y divide-border overflow-hidden">
          {isLoading ? (
            <>
              <ThreadRowSkeleton />
              <ThreadRowSkeleton />
              <ThreadRowSkeleton />
            </>
          ) : isError ? (
            <div className="p-10 text-center space-y-3">
              <AlertCircle
                className="mx-auto h-9 w-9 text-destructive"
                aria-hidden="true"
              />
              <p className="text-sm font-bold text-foreground">
                Gagal memuat daftar diskusi
              </p>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Koneksi ke server API terputus atau sedang sibuk. Periksa jaringan lalu muat ulang data.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="min-h-11 inline-flex items-center gap-2 rounded-lg border border-border bg-card hover:bg-secondary px-4 py-2 text-xs font-semibold text-foreground transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Muat Ulang
              </button>
            </div>
          ) : sorted.length > 0 ? (
            sorted.map((post) => (
              <QuestionCard
                key={post.id}
                post={post}
                onTagSelect={(tag) => handleTagToggle(tag)}
              />
            ))
          ) : (
            <div className="p-12 text-center space-y-3">
              <HelpCircle
                className="mx-auto h-9 w-9 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="text-base font-bold text-foreground">
                {debouncedSearch || selectedTag
                  ? "Tidak ada pertanyaan yang cocok"
                  : "Belum ada pertanyaan di forum"}
              </p>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                {debouncedSearch || selectedTag
                  ? "Ubah kata kunci pencarian atau hapus filter topik yang aktif."
                  : "Mulai diskusi pertama untuk mendapatkan +5 CSIT setelah wallet terverifikasi."}
              </p>
              <div className="pt-1">
                {debouncedSearch || selectedTag ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setDebounced("");
                      setSelectedTag(null);
                      setPage(1);
                    }}
                    className="min-h-11 inline-flex items-center rounded-lg border border-border bg-card hover:bg-secondary px-4 py-2 text-sm font-semibold text-foreground transition-colors"
                  >
                    Reset Pencarian
                  </button>
                ) : (
                  <Link
                    href="/ask"
                    className="min-h-11 inline-flex items-center rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground px-5 py-2.5 text-sm font-bold transition-colors"
                  >
                    Ajukan Pertanyaan Pertama
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <nav
            aria-label="Navigasi halaman diskusi"
            className="flex items-center justify-between pt-2"
          >
            <p className="text-xs text-muted-foreground tabular-nums">
              Halaman {pagination.page} dari {pagination.totalPages} ({pagination.total} pertanyaan)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="min-h-11 rounded-lg border border-border bg-card hover:bg-secondary disabled:opacity-50 px-4 py-2 text-xs font-semibold text-foreground transition-colors"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="min-h-11 rounded-lg border border-border bg-card hover:bg-secondary disabled:opacity-50 px-4 py-2 text-xs font-semibold text-foreground transition-colors"
              >
                Berikutnya
              </button>
            </div>
          </nav>
        )}
      </section>
    </div>
  );
}
