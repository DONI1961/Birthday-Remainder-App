"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isChecked, setIsChecked] = useState(false);

    useEffect(() => {
      const onboardingCompleted = localStorage.getItem("onboarding_completed");
      
      // Only redirect to welcome if they are on a deeper page and haven't completed onboarding
      // We allow the home page (/) to be accessible but we will show a welcome prompt there
      if (!onboardingCompleted && pathname !== "/welcome" && pathname !== "/") {
        router.replace("/welcome");
      } else {
        setIsChecked(true);
      }
    }, [pathname, router]);

  if (!isChecked && pathname !== "/welcome") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="h-8 w-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}
