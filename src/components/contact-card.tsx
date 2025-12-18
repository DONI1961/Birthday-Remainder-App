"use client";

import { Contact } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Eye, Send, Phone, Calendar, Sparkles } from "lucide-react";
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
  
  return (
    <Card className="group overflow-hidden transition-all hover:shadow-lg">
      <CardContent className="p-0">
        <div className="relative">
          {contact.photos[0] && (
            <div className="aspect-[3/2] overflow-hidden bg-muted">
              <img
                src={contact.photos[0]}
                alt={contact.name}
                className="h-full w-full object-cover transition-transform group-hover:scale-105"
              />
            </div>
          )}
          {!contact.photos[0] && (
            <div className="flex aspect-[3/2] items-center justify-center bg-gradient-to-br from-primary/20 to-accent">
              <span className="text-5xl font-serif font-bold text-primary/40">
                {contact.name.charAt(0)}
              </span>
            </div>
          )}
          {daysUntil !== undefined && (
            <div className="absolute right-3 top-3">
              <Badge
                variant={daysUntil === 0 ? "default" : "secondary"}
                className={daysUntil === 0 ? "animate-pulse bg-primary" : ""}
              >
                {daysUntil === 0 ? "Today!" : `${daysUntil} days`}
              </Badge>
            </div>
          )}
        </div>
        <div className="p-4 space-y-3">
          <div>
            <h3 className="font-semibold text-lg leading-tight">{contact.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="text-xs">
                {relationshipLabels[contact.relationship]}
              </Badge>
              <span className="text-sm" title={`Vibe: ${contact.messageVibe}`}>
                {vibeEmojis[contact.messageVibe]}
              </span>
            </div>
          </div>
          <div className="space-y-1 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5" />
              <span>{format(birthdayDate, "MMMM d")}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5" />
              <span>{contact.whatsappNumber}</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Auto-send</span>
              <Switch
                checked={contact.autoSendEnabled}
                onCheckedChange={(checked) => onToggleAutoSend(contact, checked)}
              />
            </div>
            <div className="flex gap-1">
              <Button size="sm" variant="ghost" onClick={() => onPreview(contact)}>
                <Eye className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="default" onClick={() => onSend(contact)}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
