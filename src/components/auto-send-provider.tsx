"use client";

import { useState, useCallback } from "react";
import { useAutoSend, AutoSendResult } from "@/hooks/use-auto-send";
import { AutoSendBanner } from "./auto-send-banner";

export function AutoSendProvider({ children }: { children: React.ReactNode }) {
  const [pendingSends, setPendingSends] = useState<AutoSendResult[]>([]);

  const handlePendingSend = useCallback((results: AutoSendResult[]) => {
    setPendingSends(results);
  }, []);

  useAutoSend(handlePendingSend);

  const handleDismiss = () => {
    setPendingSends([]);
  };

  return (
    <>
      {children}
      <AutoSendBanner pendingSends={pendingSends} onDismiss={handleDismiss} />
    </>
  );
}
