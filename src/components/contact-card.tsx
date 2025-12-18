"use client";

import { Contact } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Send, Calendar, Sparkles, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { Card3D } from "@/components/card-3d";
import { motion } from "framer-motion";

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
      className={`overflow-hidden ${isToday ? 'ring-2 ring-primary/50' : ''}`}
      tiltAmount={8}
      onClick={() => onPreview(contact)}
    >
      <div className={`${isToday ? 'bg-gradient-to-br from-primary/10 via-rose-50/50 to-amber-50/30 dark:from-primary/20 dark:via-rose-950/20 dark:to-amber-950/10' : ''}`}>
          <div className="flex items-center gap-3 p-4">
            <div className="relative shrink-0">
              {contact.photos[0] ? (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="h-14 w-14 rounded-2xl overflow-hidden bg-muted shadow-lg"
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
                  className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-indigo-500 shadow-lg"
                >
                  <span className="text-xl font-serif font-bold text-white">
                    {contact.name.charAt(0)}
                  </span>
                </motion.div>
              )}
              {isToday && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                  className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-sky-500 text-xs shadow-lg"
                >
                  🎉
                </motion.div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold truncate text-foreground">{contact.name}</h3>
                <span className="text-sm shrink-0" title={`Vibe: ${contact.messageVibe}`}>
                  {vibeEmojis[contact.messageVibe]}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Badge 
                  variant="outline" 
                  className="text-[10px] px-2 py-0.5 h-5 bg-gradient-to-r from-indigo-500/10 to-cyan-500/10 border-indigo-200/50 dark:border-indigo-800/50"
                >
                  {relationshipLabels[contact.relationship]}
                </Badge>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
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
                    variant={isToday ? "default" : "secondary"}
                    className={`text-xs font-bold ${
                      isToday 
                        ? "bg-gradient-to-r from-cyan-500 to-sky-500 text-white shadow-lg shadow-sky-500/30" 
                        : "bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-700"
                    }`}
                  >
                    {isToday ? "Today! 🎂" : `${daysUntil}d`}
                  </Badge>
                </motion.div>
              )}
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button 
                  size="icon" 
                  variant={isToday ? "default" : "ghost"}
                  className={`h-10 w-10 rounded-xl ${
                    isToday 
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40' 
                      : 'hover:bg-primary/10'
                  }`}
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
          
          <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-muted/50 to-muted/30 border-t border-border/50">
            <div 
              className="flex items-center gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br from-indigo-500/20 to-cyan-500/20">
                <Sparkles className="h-3 w-3 text-indigo-600 dark:text-indigo-400" />
              </div>
              <span className="text-xs text-muted-foreground font-medium">Auto-send</span>
              <Switch
                checked={contact.autoSendEnabled}
                onCheckedChange={(checked) => onToggleAutoSend(contact, checked)}
                className="scale-90 data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-indigo-500 data-[state=checked]:to-cyan-500"
              />
            </div>
          <button 
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors group"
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
