"use client";

import { usePathname } from "next/navigation";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { CredsProvider } from "@/hooks/useCreds";
import Navbar from "@/components/Navbar";
import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "@/context/ThemeContext";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL || "https://quiet-bullfrog-123.convex.cloud";
const convex = new ConvexReactClient(convexUrl);

export function ConvexClientProvider({ children }) {
  const pathname = usePathname();

  const isMyTeamsPage = pathname?.startsWith("/profile/myTeams/");
  return (
    <ConvexProvider client={convex}>
      <SessionProvider>
        <CredsProvider>
          <ThemeProvider>
            <Navbar />
            <ToastContainer
              position={isMyTeamsPage ? "bottom-center" : "top-right"}
              theme="dark"
              toastStyle={{
                backgroundColor: "var(--bg-secondary)",
                border: "1px solid var(--border-color)",
                color: "var(--text-primary)",
              }}
            />
            {children}
          </ThemeProvider>
        </CredsProvider>
      </SessionProvider>
    </ConvexProvider>
  );
}
