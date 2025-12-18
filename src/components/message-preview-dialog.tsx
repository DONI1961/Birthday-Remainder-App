"use client";

import { Contact } from "@/lib/types";
import { getMessagePreview, generateWhatsAppUrl } from "@/lib/whatsapp";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Send, RefreshCw, Copy, ExternalLink } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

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

  const copyMessage = () => {
    navigator.clipboard.writeText(message);
    toast.success("Message copied to clipboard!");
  };

  if (!contact) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Preview Message for {contact.name}
              {contact.customMessage ? (
                <Badge variant="secondary" className="font-normal bg-blue-100 text-blue-700 hover:bg-blue-100 border-none">
                  Custom Message
                </Badge>
              ) : (
                <Badge variant="outline" className="font-normal">
                  {contact.messageVibe}
                </Badge>
              )}
            </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {contact.photos[0] && (
            <div className="overflow-hidden rounded-xl">
              <img
                src={contact.photos[0]}
                alt="Birthday card"
                className="w-full h-48 object-cover"
              />
            </div>
          )}
          <div className="rounded-xl bg-[#e5f7e3] p-4 relative">
            <div className="absolute -top-2 left-4 w-4 h-4 bg-[#e5f7e3] rotate-45" />
            <p className="text-sm text-gray-800 whitespace-pre-wrap">{message}</p>
          </div>
          <div className="flex items-center gap-2 justify-end">
            <Button variant="outline" size="sm" onClick={regenerateMessage}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Regenerate
            </Button>
            <Button variant="outline" size="sm" onClick={copyMessage}>
              <Copy className="h-4 w-4 mr-2" />
              Copy
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => onSend(contact, message)} className="gap-2">
            <Send className="h-4 w-4" />
            Send via WhatsApp
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
