"use client";

import { Contact } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Send, Calendar, Sparkles, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { Card3D } from "@/components/card-3d";
import { ActionTooltip } from "@/components/action-tooltip";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ContactCardProps {
  contact: Contact;
  daysUntil?: number;
  onPreview: (contact: Contact) => void;
  onSend: (contact: Contact) => void;
  onToggleAutoSend: (contact: Contact, enabled: boolean) => void;
}

const relationshipLabels: Record<string, string> = {
  friend: "Friend",
  best_friend: "Best Friend",
  sibling: "Sibling",
  cousin: "Cousin",
  partner: "Partner",
  parent: "Parent",
  grandparent: "Grandparent",
  colleague: "Colleague",
  other: "Other",
};

const vibeEmojis: Record<string, string> = {
  funny: "😂",
  emotional: "💖",
  simple: "🎂",
  formal: "🎩",
  romantic: "💕",
};

export function ContactCard({
  contact,
  daysUntil,
  onPreview,
  onSend,
  onToggleAutoSend,
}: ContactCardProps) {
  const birthdayDate = new Date(2024, contact.birthdayMonth - 1, contact.birthdayDay);
  const isToday = daysUntil === 0;
  
  return (
    <Card3D
      className={cn(
        "overflow-hidden rounded-xl border border-white/5 bg-zinc-900/40 backdrop-blur-xl",
        "hover:border-white/10 transition-all duration-300",
        isToday && "ring-1 ring-rose-500/30 border-rose-500/20"
      )}
      tiltAmount={8}
      onClick={() => onPreview(contact)}
    >
        <div className={cn(isToday && "bg-gradient-to-br from-rose-500/5 to-orange-500/5")}>
          <div className="flex items-center gap-3 p-3">
            <div className="relative shrink-0">
              {contact.photos[0] ? (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="h-10 w-10 rounded-xl overflow-hidden ring-1 ring-white/10"
                >
                  <img
                    src={contact.photos[0]}
                    alt={contact.name}
                    className="h-full w-full object-cover"
                  />
                </motion.div>
              ) : (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-rose-600 ring-1 ring-white/10"
                >
                  <span className="text-base font-serif font-light text-white">
                    {contact.name.charAt(0)}
                  </span>
                </motion.div>
              )}
              {isToday && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                  className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-orange-500 text-[8px] shadow-lg"
                >
                  🎉
                </motion.div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <h3 className="text-[13px] font-medium text-white truncate">{contact.name}</h3>
                <span className="text-[10px] shrink-0" title={`Vibe: ${contact.messageVibe}`}>
                  {vibeEmojis[contact.messageVibe]}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="text-[8px] px-1.5 py-0 h-4 bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-medium">
                  {relationshipLabels[contact.relationship]}
                </Badge>
                <div className="flex items-center gap-1 text-[9px] text-zinc-500">
                  <Calendar className="h-2 w-2" />
                  <span>{format(birthdayDate, "MMM d")}</span>
                </div>
              </div>
            </div>
  
            <div className="flex items-center gap-2 shrink-0">
              {daysUntil !== undefined && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, delay: 0.1 }}
                >
                  <Badge
                    className={cn(
                      "text-[9px] font-bold px-1.5 py-0 h-4",
                      isToday 
                        ? "bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg shadow-rose-500/20" 
                        : "bg-zinc-800/50 text-zinc-400 border border-white/5"
                    )}
                  >
                    {isToday ? "Today!" : `${daysUntil}d`}
                  </Badge>
                </motion.div>
              )}
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <ActionTooltip content="Send a personalized birthday message via WhatsApp.">
                    <Button 
                      size="icon" 
                      className={cn(
                        "h-7 w-7 rounded-full transition-all",
                        isToday 
                          ? "bg-white text-zinc-900 shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:bg-zinc-200" 
                          : "bg-zinc-800/50 text-zinc-400 border border-white/5 hover:bg-zinc-800 hover:text-white"
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSend(contact);
                      }}
                    >
                      <Send className="h-2.5 w-2.5" />
                    </Button>
                  </ActionTooltip>
                </motion.div>
            </div>
          </div>
          
          <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-800/20 border-t border-white/5">
            <ActionTooltip content="Enable AI to automatically generate and send wishes on their birthday.">
              <div 
                className="flex items-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex h-5 w-5 items-center justify-center rounded-lg bg-amber-500/10">
                  <Sparkles className="h-3 w-3 text-amber-400" />
                </div>
                <span className="text-[10px] text-zinc-500 font-medium">Auto-send</span>
                <Switch
                  checked={contact.autoSendEnabled}
                  onCheckedChange={(checked) => onToggleAutoSend(contact, checked)}
                  className="scale-[0.7] data-[state=checked]:bg-indigo-500"
                />
              </div>
            </ActionTooltip>
          <button 
            className="flex items-center gap-1 text-[10px] text-zinc-500 hover:text-white transition-colors group"
            onClick={(e) => {
              e.stopPropagation();
              onPreview(contact);
            }}
          >
            <span className="group-hover:underline">Preview</span>
            <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </Card3D>
  );
}
