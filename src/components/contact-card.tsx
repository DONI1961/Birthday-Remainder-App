"use client";

import { Contact } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Send, Calendar, Sparkles, ChevronRight } from "lucide-react";
import { format } from "date-fns";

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
    <Card className={`overflow-hidden transition-all active:scale-[0.99] ${isToday ? 'ring-2 ring-primary/50 bg-primary/5' : ''}`}>
      <CardContent className="p-0">
        <div className="flex items-center gap-3 p-3">
          <div 
            className="relative shrink-0 cursor-pointer"
            onClick={() => onPreview(contact)}
          >
            {contact.photos[0] ? (
              <div className="h-14 w-14 rounded-2xl overflow-hidden bg-muted">
                <img
                  src={contact.photos[0]}
                  alt={contact.name}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent">
                <span className="text-xl font-serif font-bold text-primary/60">
                  {contact.name.charAt(0)}
                </span>
              </div>
            )}
            {isToday && (
              <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] animate-bounce">
                🎉
              </div>
            )}
          </div>
          
          <div className="flex-1 min-w-0" onClick={() => onPreview(contact)}>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold truncate">{contact.name}</h3>
              <span className="text-sm shrink-0" title={`Vibe: ${contact.messageVibe}`}>
                {vibeEmojis[contact.messageVibe]}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5">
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
              <Badge
                variant={isToday ? "default" : "secondary"}
                className={`text-xs ${isToday ? "animate-pulse" : ""}`}
              >
                {isToday ? "Today!" : `${daysUntil}d`}
              </Badge>
            )}
            <Button 
              size="icon" 
              variant={isToday ? "default" : "ghost"}
              className={`h-10 w-10 rounded-xl ${isToday ? 'shadow-lg shadow-primary/30' : ''}`}
              onClick={() => onSend(contact)}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex items-center justify-between px-3 py-2 bg-muted/30 border-t">
          <div 
            className="flex items-center gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <Sparkles className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Auto-send</span>
            <Switch
              checked={contact.autoSendEnabled}
              onCheckedChange={(checked) => onToggleAutoSend(contact, checked)}
              className="scale-90"
            />
          </div>
          <button 
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            onClick={() => onPreview(contact)}
          >
            Preview
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
