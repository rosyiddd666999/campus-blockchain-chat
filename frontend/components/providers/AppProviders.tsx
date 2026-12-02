"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { WagmiProvider, useAccount } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RainbowKitProvider, darkTheme, lightTheme } from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import { config } from "@/lib/wagmi";
import { useAppStore } from "@/lib/store";
import { NotificationProvider } from "@/components/notifications/NotificationProvider";
import { TransactionStatus } from "@/components/web3/TransactionStatus";

const emptySubscribe = () => () => {};

function useIsMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function WalletSync() {
  const { address, isConnected } = useAccount();
  const clearAuth = useAppStore((state) => state.clearAuth);
  const currentUser = useAppStore((state) => state.currentUser);

  useEffect(() => {
    if (!isConnected || !address) {
      clearAuth();
      return;
    }
    if (currentUser && currentUser.walletAddress.toLowerCase() !== address.toLowerCase()) {
      clearAuth(currentUser.walletAddress);
    }
  }, [address, isConnected, currentUser, clearAuth]);

  return null;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const mounted = useIsMounted();

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-zinc-500 dark:text-zinc-400 text-sm font-medium animate-pulse">
            Loading ICP Chat...
          </p>
        </div>
      </div>
    );
  }

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          theme={{
            lightMode: lightTheme({
              accentColor: "#10b981",
              accentColorForeground: "white",
              borderRadius: "medium",
            }),
            darkMode: darkTheme({
              accentColor: "#10b981",
              accentColorForeground: "white",
              borderRadius: "medium",
            }),
          }}
        >
          <WalletSync />
          <NotificationProvider>
            {children}
            <TransactionStatus />
          </NotificationProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
