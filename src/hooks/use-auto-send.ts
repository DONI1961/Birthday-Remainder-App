"use client";

import { useEffect, useCallback, useRef } from "react";
import { Contact } from "@/lib/types";
import { getTodaysBirthdays, addMessageLog } from "@/lib/storage";
import { generateWhatsAppUrl } from "@/lib/whatsapp";
import { generateMessage } from "@/lib/templates";
import { toast } from "sonner";

const LAST_CHECK_KEY = "auto_send_last_check";
const SENT_TODAY_KEY = "auto_send_sent_today";

function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

function getSentTodayIds(): string[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(SENT_TODAY_KEY);
  if (!data) return [];
  try {
    const parsed = JSON.parse(data);
    if (parsed.date !== getToday()) return [];
    return parsed.ids || [];
  } catch {
    return [];
  }
}

function markAsSentToday(contactId: string) {
  const ids = getSentTodayIds();
  if (!ids.includes(contactId)) {
    ids.push(contactId);
  }
  localStorage.setItem(
    SENT_TODAY_KEY,
    JSON.stringify({ date: getToday(), ids })
  );
}

function shouldCheckNow(): boolean {
  if (typeof window === "undefined") return false;
  const lastCheck = localStorage.getItem(LAST_CHECK_KEY);
  if (!lastCheck) return true;
  const lastDate = new Date(lastCheck);
  const now = new Date();
  return now.getTime() - lastDate.getTime() > 60000;
}

function markChecked() {
  localStorage.setItem(LAST_CHECK_KEY, new Date().toISOString());
}

function isTimeToSend(sendTime: string): boolean {
  const now = new Date();
  const [hours, minutes] = sendTime.split(":").map(Number);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = hours * 60 + minutes;
  return currentMinutes >= targetMinutes;
}

async function requestNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  return result === "granted";
}

function showNotification(contact: Contact, message: string) {
  if (!("Notification" in window) || Notification.permission !== "granted")
    return;

  const notification = new Notification(`🎂 ${contact.name}'s Birthday!`, {
    body: `Tap to send birthday wishes via WhatsApp`,
    icon: contact.photos[0] || "/icon-192.png",
    tag: `birthday-${contact.id}`,
    requireInteraction: true,
  });

  notification.onclick = () => {
    const url = generateWhatsAppUrl(contact.whatsappNumber, message);
    window.open(url, "_blank");
    notification.close();
    window.focus();
  };
}

export interface AutoSendResult {
  contact: Contact;
  message: string;
  send: () => Promise<void>;
}

export function useAutoSend(onPendingSend?: (results: AutoSendResult[]) => void) {
  const checkingRef = useRef(false);

  const checkAndNotify = useCallback(async () => {
    if (checkingRef.current) return;
    if (!shouldCheckNow()) return;

    checkingRef.current = true;
    markChecked();

    try {
      const todaysBirthdays = await getTodaysBirthdays();
      const sentIds = getSentTodayIds();

      const pendingContacts = todaysBirthdays.filter(
        (contact) =>
          contact.autoSendEnabled &&
          !sentIds.includes(contact.id) &&
          isTimeToSend(contact.sendTime)
      );

      if (pendingContacts.length === 0) {
        checkingRef.current = false;
        return;
      }

      const hasPermission = await requestNotificationPermission();

      const results: AutoSendResult[] = pendingContacts.map((contact) => {
        const message =
          contact.customMessage ||
          generateMessage(contact.name, contact.relationship, contact.messageVibe);

        return {
          contact,
          message,
          send: async () => {
            const url = generateWhatsAppUrl(contact.whatsappNumber, message);
            window.open(url, "_blank");

            await addMessageLog({
              id: crypto.randomUUID(),
              contactId: contact.id,
              contactName: contact.name,
              sentAt: new Date().toISOString(),
              status: "sent",
              messagePreview: message,
              imageUsed: contact.photos[0],
            });

            markAsSentToday(contact.id);
            toast.success(`Opened WhatsApp for ${contact.name}`);
          },
        };
      });

      if (hasPermission) {
        results.forEach(({ contact, message }) => {
          showNotification(contact, message);
        });
      }

      if (onPendingSend && results.length > 0) {
        onPendingSend(results);
      }
    } catch (error) {
      console.error("Auto-send check failed:", error);
    } finally {
      checkingRef.current = false;
    }
  }, [onPendingSend]);

  useEffect(() => {
    checkAndNotify();
    const interval = setInterval(checkAndNotify, 60000);
    return () => clearInterval(interval);
  }, [checkAndNotify]);

  return { checkNow: checkAndNotify };
}
