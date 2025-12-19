"use client";

import { useEffect } from "react";
import { App } from "@capacitor/app";
import { useRouter, usePathname } from "next/navigation";
import { StatusBar, Style } from "@capacitor/status-bar";
import { SplashScreen } from "@capacitor/splash-screen";
import { Capacitor } from "@capacitor/core";
import { Contacts } from "@capacitor-community/contacts";
import { Camera } from "@capacitor/camera";

export function CapacitorManager() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    // Handle back button for Android
    const backButtonListener = App.addListener("backButton", () => {
      if (pathname === "/" || pathname === "/login") {
        App.exitApp();
      } else {
        router.back();
      }
    });

    // Style status bar
    StatusBar.setStyle({ style: Style.Dark });
    StatusBar.setOverlaysWebView({ overlay: true });
    StatusBar.setBackgroundColor({ color: "transparent" });

    // Hide splash screen after app is ready
    SplashScreen.hide();

    // Request initial permissions as key user requirement
    const requestPermissions = async () => {
      try {
        await Contacts.requestPermissions();
        // Request photos permission explicitly for gallery access
        await Camera.requestPermissions({ permissions: ['photos'] });
      } catch (error) {
        console.error("Error requesting permissions:", error);
      }
    };

    requestPermissions();

    return () => {
      backButtonListener.then((l) => l.remove());
    };
  }, [pathname, router]);

  return null;
}
