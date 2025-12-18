"use client";

import { Contact } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Send, Calendar, Sparkles, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { Card3D } from "@/components/card-3d";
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
        "overflow-hidden rounded-[28px] border border-white/5 bg-zinc-900/40 backdrop-blur-xl",
        "hover:border-white/10 transition-all duration-300",
        isToday && "ring-1 ring-rose-500/30 border-rose-500/20"
      )}
      tiltAmount={8}
      onClick={() => onPreview(contact)}
    >
      <div className={cn(isToday && "bg-gradient-to-br from-rose-500/5 to-orange-500/5")}>
        <div className="flex items-center gap-4 p-5">
          <div className="relative shrink-0">
            {contact.photos[0] ? (
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="h-14 w-14 rounded-2xl overflow-hidden ring-2 ring-white/10"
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
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-rose-600 ring-2 ring-white/10"
              >
                <span className="text-xl font-serif font-light text-white">
                  {contact.name.charAt(0)}
                </span>
              </motion.div>
            )}
            {isToday && (
              <motion.div
                animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-orange-500 text-xs shadow-lg"
              >
                🎉
              </motion.div>
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-medium text-white truncate">{contact.name}</h3>
              <span className="text-sm shrink-0" title={`Vibe: ${contact.messageVibe}`}>
                {vibeEmojis[contact.messageVibe]}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Badge className="text-[10px] px-2.5 py-0.5 h-auto bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-medium">
                {relationshipLabels[contact.relationship]}
              </Badge>
              <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                <Calendar className="h-3 w-3" />
                <span>{format(birthdayDate, "MMM d")}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {daysUntil !== undefined && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, delay: 0.1 }}
              >
                <Badge
                  className={cn(
                    "text-xs font-bold px-3 py-1",
                    isToday 
                      ? "bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg shadow-rose-500/20" 
                      : "bg-zinc-800/50 text-zinc-400 border border-white/5"
                  )}
                >
                  {isToday ? "Today! 🎂" : `${daysUntil}d`}
                </Badge>
              </motion.div>
            )}
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <Button 
                size="icon" 
                className={cn(
                  "h-11 w-11 rounded-full transition-all",
                  isToday 
                    ? "bg-white text-zinc-900 shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:bg-zinc-200" 
                    : "bg-zinc-800/50 text-zinc-400 border border-white/5 hover:bg-zinc-800 hover:text-white"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  onSend(contact);
                }}
              >
                <Send className="h-4 w-4" />
              </Button>
            </motion.div>
          </div>
        </div>
        
        <div className="flex items-center justify-between px-5 py-3 bg-zinc-800/20 border-t border-white/5">
          <div 
            className="flex items-center gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500/10">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            </div>
            <span className="text-xs text-zinc-500 font-medium">Auto-send</span>
            <Switch
              checked={contact.autoSendEnabled}
              onCheckedChange={(checked) => onToggleAutoSend(contact, checked)}
              className="scale-90 data-[state=checked]:bg-indigo-500"
            />
          </div>
          <button 
            className="flex items-center gap-1 text-xs text-zinc-500 hover:text-white transition-colors group"
            onClick={(e) => {
              e.stopPropagation();
              onPreview(contact);
            }}
          >
            <span className="group-hover:underline">Preview</span>
            <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </Card3D>
  );
}
