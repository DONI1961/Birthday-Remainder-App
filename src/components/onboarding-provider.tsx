"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { LoadingScreen } from "@/components/loading-screen";

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isChecked, setIsChecked] = useState(false);

  useEffect(() => {
    const onboardingCompleted = localStorage.getItem("onboarding_completed");

    const isPublicAuthPage = pathname === "/login" || pathname === "/signup";

    // Only redirect to welcome if they are on a deeper page and haven't completed onboarding,
    // and aren't trying to log in or sign up.
    if (!onboardingCompleted && pathname !== "/welcome" && pathname !== "/" && !isPublicAuthPage) {
      router.replace("/welcome");
    } else {
      setIsChecked(true);
    }
  }, [pathname, router]);

  if (!isChecked && pathname !== "/welcome") {
    return <LoadingScreen />;
  }

  return <>{children}</>;
}
