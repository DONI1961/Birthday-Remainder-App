"use client";

import { useState } from "react";
import { AutoSendResult } from "@/hooks/use-auto-send";
import { Button } from "@/components/ui/button";
import { X, Send, Cake, Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface AutoSendBannerProps {
  pendingSends: AutoSendResult[];
  onDismiss: () => void;
}

export function AutoSendBanner({ pendingSends, onDismiss }: AutoSendBannerProps) {
  const [sending, setSending] = useState<string | null>(null);

  if (pendingSends.length === 0) return null;

  const handleSend = async (result: AutoSendResult) => {
    setSending(result.contact.id);
    await result.send();
    setSending(null);
  };

  const handleSendAll = async () => {
    for (const result of pendingSends) {
      setSending(result.contact.id);
      await result.send();
      await new Promise((r) => setTimeout(r, 500));
    }
    setSending(null);
    onDismiss();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="fixed top-4 left-4 right-4 md:left-auto md:right-6 md:top-6 md:max-w-md z-50"
      >
        <div className="rounded-3xl border border-rose-500/20 bg-zinc-900/95 backdrop-blur-xl p-5 shadow-2xl shadow-rose-500/10">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center animate-pulse">
                <Cake className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-serif text-lg text-white">Birthday Reminders</h3>
                <p className="text-zinc-500 text-sm">
                  {pendingSends.length} message{pendingSends.length > 1 ? "s" : ""} ready to send
                </p>
              </div>
            </div>
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 rounded-full text-zinc-500 hover:text-white hover:bg-white/10"
              onClick={onDismiss}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-3 mb-4 max-h-[200px] overflow-y-auto">
            {pendingSends.map((result) => (
              <div
                key={result.contact.id}
                className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-800/50 border border-white/5"
              >
                <div className="h-10 w-10 rounded-xl overflow-hidden shrink-0">
                  {result.contact.photos[0] ? (
                    <img
                      src={result.contact.photos[0]}
                      alt={result.contact.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-indigo-500 to-rose-500 flex items-center justify-center">
                      <span className="text-white font-medium text-sm">
                        {result.contact.name.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm truncate">
                    {result.contact.name}
                  </p>
                  <p className="text-zinc-500 text-xs truncate">
                    {result.message.slice(0, 50)}...
                  </p>
                </div>
                <Button
                  size="sm"
                  className="h-9 px-4 rounded-full bg-green-600 hover:bg-green-700 text-white shrink-0"
                  onClick={() => handleSend(result)}
                  disabled={sending === result.contact.id}
                >
                  {sending === result.contact.id ? (
                    <span className="animate-spin">⏳</span>
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                </Button>
              </div>
            ))}
          </div>

          {pendingSends.length > 1 && (
            <Button
              className="w-full h-12 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-medium"
              onClick={handleSendAll}
              disabled={!!sending}
            >
              <Send className="h-4 w-4 mr-2" />
              Send All Messages
            </Button>
          )}

          <p className="text-center text-zinc-600 text-xs mt-3">
            <Bell className="h-3 w-3 inline mr-1" />
            Enable notifications for automatic reminders
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
