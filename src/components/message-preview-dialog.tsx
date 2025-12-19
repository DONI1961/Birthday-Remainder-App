"use client";

import { Contact } from "@/lib/types";
import { getMessagePreview } from "@/lib/whatsapp";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Send, RefreshCw, Copy, Sparkles, Wand2, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface MessagePreviewDialogProps {
  contact: Contact | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSend: (contact: Contact, message: string) => void;
}

export function MessagePreviewDialog({
  contact,
  open,
  onOpenChange,
  onSend,
}: MessagePreviewDialogProps) {
  const [message, setMessage] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showMagic, setShowMagic] = useState(false);

  useEffect(() => {
    if (contact) {
      setMessage(getMessagePreview(contact));
    }
  }, [contact]);

  const regenerateMessage = () => {
    if (contact) {
      setMessage(getMessagePreview(contact));
    }
  };

  const generateAIWish = async () => {
    if (!contact) return;
    
    setIsGenerating(true);
    setShowMagic(true);
    
    try {
      const currentYear = new Date().getFullYear();
      const age = contact.birthdayYear ? currentYear - contact.birthdayYear : undefined;
      
      const response = await fetch("/api/generate-wish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contact.name,
          relationship: contact.relationship,
          vibe: contact.messageVibe,
          age,
        }),
      });
      
      if (!response.ok) throw new Error("Failed to generate");
      
      const data = await response.json();
      setMessage(data.wish);
      toast.success("AI-generated wish ready!");
    } catch {
      toast.error("Failed to generate AI wish");
    } finally {
      setIsGenerating(false);
      setTimeout(() => setShowMagic(false), 500);
    }
  };

  const copyMessage = () => {
    navigator.clipboard.writeText(message);
    toast.success("Message copied to clipboard!");
  };

  if (!contact) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[90vw] sm:max-w-md overflow-hidden border-0 shadow-2xl bg-gradient-to-b from-card to-card/95">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", duration: 0.5 }}
        >
            <DialogHeader className="relative">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <DialogTitle className="flex items-center gap-2 text-xl">
                  <span className="bg-gradient-to-r from-cyan-500 to-indigo-600 bg-clip-text text-transparent font-bold">
                    {contact.name}
                  </span>
                  {contact.customMessage ? (
                    <Badge variant="secondary" className="font-normal bg-cyan-100 text-cyan-700 hover:bg-cyan-100 border-none">
                      Custom
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="font-normal capitalize">
                      {contact.messageVibe}
                    </Badge>
                  )}
                </DialogTitle>
              </motion.div>
            </DialogHeader>

              <div className="space-y-3 py-3">
                {contact.photos[0] && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.15 }}
                    className="relative overflow-hidden rounded-xl group"
                    style={{ perspective: 1000 }}
                  >
                    <motion.div
                      whileHover={{ scale: 1.02, rotateY: 5 }}
                      transition={{ type: "spring", stiffness: 300 }}
                      className="relative"
                    >
                      <img
                        src={contact.photos[0]}
                        alt="Birthday card"
                        className="w-full h-32 object-cover rounded-xl"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent rounded-xl" />
                      <motion.div
                        className="absolute bottom-2 left-3 right-3 flex items-center gap-2"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                      >
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/90 backdrop-blur-sm text-sm shadow-lg">
                          🎂
                        </div>
                        <span className="text-white font-medium text-xs drop-shadow-lg">
                          Birthday Wishes
                        </span>
                      </motion.div>
                    </motion.div>
                  </motion.div>
                )}
  
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="relative"
                >
                  <AnimatePresence>
                    {showMagic && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-10 flex items-center justify-center bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 rounded-xl backdrop-blur-sm"
                      >
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        >
                          <Sparkles className="h-6 w-6 text-cyan-500" />
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
  
                  <div className="rounded-xl bg-gradient-to-br from-cyan-50 to-indigo-50 dark:from-cyan-950/50 dark:to-indigo-900/30 p-4 relative overflow-hidden shadow-inner">
                    <div className="absolute -top-2 left-6 w-3 h-3 bg-gradient-to-br from-cyan-50 to-indigo-50 dark:from-cyan-950/50 dark:to-indigo-900/30 rotate-45 shadow-inner" />
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-indigo-200/30 to-transparent rounded-full blur-2xl" />
                    <p className="text-[13px] text-gray-800 dark:text-gray-200 whitespace-pre-wrap relative z-10 leading-relaxed">
                      {message}
                    </p>
                  </div>
                </motion.div>
  
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="flex items-center gap-2 justify-between"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={generateAIWish}
                    disabled={isGenerating}
                    className="h-8 gap-1.5 bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 hover:from-cyan-500/20 hover:to-indigo-500/20 border-cyan-200 dark:border-cyan-800 transition-all duration-300"
                  >
                    {isGenerating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Wand2 className="h-3.5 w-3.5 text-cyan-500" />
                    )}
                    <span className="bg-gradient-to-r from-cyan-600 to-indigo-600 bg-clip-text text-transparent font-medium text-[12px]">
                      AI Generate
                    </span>
                  </Button>
  
                  <div className="flex gap-1.5">
                    <Button variant="ghost" size="sm" onClick={regenerateMessage} className="h-8 gap-1 px-2 text-[11px]">
                      <RefreshCw className="h-3 w-3" />
                      Shuffle
                    </Button>
                    <Button variant="ghost" size="sm" onClick={copyMessage} className="h-8 gap-1 px-2 text-[11px]">
                      <Copy className="h-3 w-3" />
                      Copy
                    </Button>
                  </div>
                </motion.div>
              </div>
  
              <DialogFooter className="gap-2 pt-2 border-t border-white/5">
                <Button variant="outline" onClick={() => onOpenChange(false)} className="h-8 text-xs rounded-lg">
                  Cancel
                </Button>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    onClick={() => onSend(contact, message)}
                    className="h-8 gap-2 text-xs rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-600 hover:to-indigo-700 shadow-lg shadow-cyan-500/30 px-4"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </Button>
                </motion.div>
              </DialogFooter>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
