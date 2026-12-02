"use client";

import React, { useEffect, useState, useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Sun,
  Moon,
  HelpCircle,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { useAccount, useDisconnect, useConnect } from "wagmi";

import { TokenBalance } from "../web3/TokenBalance";
import { OnboardingModal } from "../web3/OnboardingModal";
import { useAppStore } from "@/lib/store";

const emptySubscribe = () => () => {};

function useTheme() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window === "undefined") return "light";
    const saved = localStorage.getItem("icp-chat-theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("icp-chat-theme", next);
      return next;
    });
  }, []);

  return { theme, toggle, mounted };
}

function useBackendStatus() {
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}`,
          { signal: AbortSignal.timeout(3000) }
        );
        if (!cancelled) setIsOnline(res.ok);
      } catch {
        if (!cancelled) setIsOnline(false);
      }
    }

    void check();
    const interval = setInterval(() => {
      void check();
    }, 30_000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return isOnline;
}

interface IconButtonProps {
  onClick?: () => void;
  title: string;
  children: React.ReactNode;
  "aria-label"?: string;
}

function IconButton({
  onClick,
  title,
  children,
  "aria-label": ariaLabel,
}: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={ariaLabel ?? title}
      className="icon-btn"
    >
      {children}
    </button>
  );
}

function BackendStatusDot() {
  const isOnline = useBackendStatus();
  if (isOnline === null) return null;

  return (
    <span
      title={isOnline ? "Backend online" : "Backend offline"}
      className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-border bg-card"
    >
      {isOnline ? (
        <>
          <Wifi className="h-3.5 w-3.5 text-accent-ink" aria-hidden="true" />
          <span className="text-accent-ink">API</span>
        </>
      ) : (
        <>
          <WifiOff className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />
          <span className="text-destructive">Offline</span>
        </>
      )}
    </span>
  );
}

export function Navbar() {
  const { theme, toggle, mounted } = useTheme();
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [walletError, setWalletError] = useState<string | null>(null);

  const { address, isConnected } = useAccount();
  const currentUser = useAppStore((s) => s.currentUser);
  const jwt = useAppStore((s) => s.jwt);

  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  const handleConnect = async () => {
    setWalletError(null);
    try {
      const available = connectors ?? [];
      const metamaskConnector =
        available.find((c) => {
          const id = String(c.id ?? "");
          const type = String(c.type ?? "");
          return (
            type.toLowerCase() === "injected" ||
            id.toLowerCase().includes("injected")
          );
        }) ?? available[0];

      if (!metamaskConnector) {
        setWalletError("Ekstensi MetaMask tidak ditemukan. Pasang MetaMask lalu muat ulang halaman.");
        return;
      }

      const type = String(metamaskConnector.type ?? "").toLowerCase();
      const isInjected =
        type === "injected" ||
        String(metamaskConnector.id ?? "").toLowerCase().includes("injected");

      if (isInjected) {
        const ethereum = (
          window as unknown as {
            ethereum?: { request: (args: { method: string }) => Promise<unknown> };
          }
        )?.ethereum;
        if (!ethereum?.request) {
          setWalletError("MetaMask tidak terdeteksi di browser. Silakan pasang ekstensi MetaMask.");
          return;
        }
        await ethereum.request({ method: "eth_requestAccounts" });
      }

      await connect({ connector: metamaskConnector });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Koneksi wallet dibatalkan.";
      setWalletError(msg);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border glass">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand Wordmark & Geometric Monogram */}
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 rounded-lg py-1 pr-2 text-foreground hover:opacity-90 transition-opacity"
        >
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-extrabold tracking-tight"
            aria-hidden="true"
          >
            ICP
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-foreground">
              Informatika
            </span>
            <span className="block text-[11px] font-medium text-muted-foreground">
              Community Ledger
            </span>
          </span>
        </Link>

        {/* Right controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {process.env.NODE_ENV === "development" && <BackendStatusDot />}

          <TokenBalance />

          {mounted && isConnected && address ? (
            jwt && currentUser ? (
              <button
                type="button"
                onClick={() => disconnect()}
                className="min-h-11 rounded-lg border border-border bg-card hover:bg-secondary text-foreground px-3.5 py-2 text-xs font-mono font-semibold transition-colors"
                title="Putuskan koneksi wallet"
              >
                {address.slice(0, 6)}...{address.slice(-4)}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsOnboardingOpen(true)}
                className="min-h-11 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2 text-xs font-bold transition-colors"
              >
                Login SIWE
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={handleConnect}
              className="min-h-11 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2 text-xs font-bold transition-colors"
            >
              Connect Wallet
            </button>
          )}

          <IconButton
            onClick={() => setIsOnboardingOpen(true)}
            title="Panduan Web3 & Faucet Sepolia"
          >
            <HelpCircle className="h-4.5 w-4.5" aria-hidden="true" />
          </IconButton>

          <IconButton
            onClick={toggle}
            title={theme === "dark" ? "Ganti ke Light Mode" : "Ganti ke Dark Mode"}
          >
            {mounted ? (
              theme === "dark" ? (
                <Sun className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Moon className="h-4.5 w-4.5" aria-hidden="true" />
              )
            ) : (
              <span className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </IconButton>
        </div>
      </div>

      {walletError && (
        <div
          role="alert"
          className="border-t border-destructive/20 bg-destructive/10 px-4 py-2 text-xs text-destructive"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <span>{walletError}</span>
            <button
              type="button"
              onClick={() => setWalletError(null)}
              aria-label="Tutup pesan error wallet"
              className="inline-flex h-7 w-7 items-center justify-center rounded hover:bg-destructive/15"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
      />
    </header>
  );
}

export default Navbar;
