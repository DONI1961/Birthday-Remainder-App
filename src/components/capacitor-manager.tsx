"use client";

import { useEffect } from "react";
import { App } from "@capacitor/app";
import { useRouter, usePathname } from "next/navigation";
import { StatusBar, Style } from "@capacitor/status-bar";
import { SplashScreen } from "@capacitor/splash-screen";
import { Capacitor } from "@capacitor/core";

export function CapacitorManager() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    // Handle back button for Android
    const backButtonListener = App.addListener("backButton", (data) => {
      if (pathname === "/" || pathname === "/login") {
        App.exitApp();
      } else {
        router.back();
      }
    });

    // Style status bar
    StatusBar.setStyle({ style: Style.Dark });
    StatusBar.setBackgroundColor({ color: "#02040a" });

    // Hide splash screen after app is ready
    SplashScreen.hide();

    return () => {
      backButtonListener.then((l) => l.remove());
    };
  }, [pathname, router]);

  return null;
}
