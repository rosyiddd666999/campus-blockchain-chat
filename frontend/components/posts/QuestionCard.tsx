"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ThumbsUp, CheckCircle2, ExternalLink } from "lucide-react";
import { useAccount } from "wagmi";
import { useQueryClient } from "@tanstack/react-query";
import { postsApi, ApiError, type Post } from "@/lib/api";
import { useAppStore } from "@/lib/store";

interface QuestionCardProps {
  post: Post;
  onTagSelect?: (tag: string) => void;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function shortAddress(addr: string) {
  if (!addr) return "0x0000...0000";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function QuestionCard({ post, onTagSelect }: QuestionCardProps) {
  const { address, isConnected } = useAccount();
  const addTransaction = useAppStore((s) => s.addTransaction);
  const confirmTransaction = useAppStore((s) => s.confirmTransaction);
  const failTransaction = useAppStore((s) => s.failTransaction);
  const queryClient = useQueryClient();

  const [likeCount, setLikeCount] = useState(post.likesCount);
  const [hasLiked, setHasLiked] = useState(post.isLikedByMe ?? false);
  const [isLiking, setIsLiking] = useState(false);
  const [likeError, setLikeError] = useState<string | null>(null);

  const handleLike = async () => {
    setLikeError(null);
    if (!isConnected || !address) {
      setLikeError("Hubungkan wallet untuk memberi suka.");
      return;
    }
    if (isLiking) return;

    const wasLiked = hasLiked;
    setHasLiked(!wasLiked);
    setLikeCount((prev) => prev + (wasLiked ? -1 : 1));
    setIsLiking(true);

    const txHash = addTransaction(
      wasLiked
        ? `Unlike question: "${post.title.slice(0, 40)}..."`
        : `Like question & trigger 2 CSIT reward: "${post.title.slice(0, 40)}..."`
    );

    try {
      const result = await postsApi.like(post.id, address);
      setHasLiked(result.liked);
      confirmTransaction(txHash);
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    } catch (err) {
      setHasLiked(wasLiked);
      setLikeCount((prev) => prev + (wasLiked ? 1 : -1));
      failTransaction(txHash);
      setLikeError(err instanceof ApiError ? err.message : "Gagal memproses suka.");
    } finally {
      setIsLiking(false);
    }
  };

  const explorerUrl = post.txHash
    ? `https://sepolia.etherscan.io/tx/${post.txHash}`
    : null;

  return (
    <article className="p-5 sm:px-6 sm:py-5 transition-colors hover:bg-secondary/35">
      <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-6">
        {/* Left Metric Column */}
        <div className="flex flex-row md:flex-col items-center md:items-stretch gap-2.5 md:w-32 shrink-0">
          <div
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold tabular-nums ${
              post.bestAnswerId
                ? "border-primary/30 bg-primary/10 text-accent-ink"
                : "border-border bg-secondary/60 text-foreground"
            }`}
          >
            {post.bestAnswerId && (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{post.answersCount} Jawaban</span>
          </div>

          <button
            type="button"
            onClick={handleLike}
            disabled={isLiking}
            aria-label={hasLiked ? "Batalkan suka pertanyaan ini" : "Sukai pertanyaan ini"}
            aria-pressed={hasLiked}
            className={`min-h-11 inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold tabular-nums transition-colors disabled:opacity-60 ${
              hasLiked
                ? "border-primary bg-primary/10 text-accent-ink"
                : "border-border bg-card text-foreground hover:bg-secondary"
            }`}
          >
            <ThumbsUp
              className={`h-3.5 w-3.5 ${hasLiked ? "fill-current" : ""}`}
              aria-hidden="true"
            />
            <span>{likeCount} Suka</span>
          </button>
        </div>

        {/* Right Content Column */}
        <div className="flex-1 min-w-0 space-y-2.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
            <Link
              href={`/profile/${post.author?.walletAddress ?? ""}`}
              className="font-semibold text-foreground hover:text-accent-ink transition-colors"
            >
              {post.author?.name || shortAddress(post.author?.walletAddress || "")}
            </Link>
            <span aria-hidden="true">&middot;</span>
            <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
            {post.bestAnswerId && (
              <span className="badge badge-primary ml-auto">
                Solusi Terpilih
              </span>
            )}
          </div>

          <h2 className="text-base sm:text-lg font-bold leading-snug text-foreground">
            <Link
              href={`/question/${post.id}`}
              className="hover:text-accent-ink transition-colors"
            >
              {post.title}
            </Link>
          </h2>

          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {post.body}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {post.tags.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) =>
                  onTagSelect ? (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => onTagSelect(tag)}
                      className="min-h-9 rounded-md border border-border bg-secondary/70 hover:bg-secondary px-2.5 py-1 text-xs font-medium text-foreground transition-colors"
                    >
                      #{tag}
                    </button>
                  ) : (
                    <span
                      key={tag}
                      className="rounded-md border border-border bg-secondary/70 px-2.5 py-1 text-xs font-medium text-muted-foreground"
                    >
                      #{tag}
                    </span>
                  )
                )}
              </div>
            ) : (
              <span />
            )}

            {explorerUrl && (
              <a
                href={explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-accent-ink transition-colors py-1"
                title="Lihat transaksi di Sepolia Etherscan"
              >
                <span>
                  Tx: {post.txHash!.slice(0, 6)}...{post.txHash!.slice(-4)}
                </span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>

          {likeError && (
            <p role="alert" className="text-xs font-medium text-destructive pt-1">
              {likeError}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default QuestionCard;
