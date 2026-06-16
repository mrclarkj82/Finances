"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { AccessDenied } from "@/components/AccessDenied";
import { LoadingScreen } from "@/components/LoadingScreen";
import { useAuth } from "@/context/AuthContext";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading, isAllowedUser } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, router, user]);

  if (loading) {
    return <LoadingScreen message="Checking your secure session..." />;
  }

  if (!user) {
    return <LoadingScreen message="Opening sign-in..." />;
  }

  if (!isAllowedUser) {
    return <AccessDenied />;
  }

  return children;
}
