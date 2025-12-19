"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { LoadingScreen } from "@/components/loading-screen";

const publicRoutes = ["/login", "/signup", "/welcome"];

export function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      const normalizedPathname = pathname.replace(/\/$/, "") || "/";
      const isPublicRoute = publicRoutes.some(route => 
        normalizedPathname === route || normalizedPathname === route.replace(/\/$/, "")
      );
      
      if (!user && !isPublicRoute) {
        router.push("/login/");
      } else if (user && (normalizedPathname === "/login" || normalizedPathname === "/signup")) {
        router.push("/");
      }
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return <LoadingScreen />;
  }

  return <>{children}</>;
}
