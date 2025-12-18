"use client";

import { useState, useEffect } from "react";
import { Contact, Relationship, MessageVibe } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { birthdayCards } from "@/lib/birthday-cards";
import { Plus, X, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { ScrollArea } from "@/components/ui/scroll-area";

interface AddContactDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (contact: Contact) => void;
  editContact?: Contact | null;
}

const relationships: { value: Relationship; label: string }[] = [
  { value: "friend", label: "Friend" },
  { value: "best_friend", label: "Best Friend" },
  { value: "sibling", label: "Sibling" },
  { value: "cousin", label: "Cousin" },
  { value: "partner", label: "Partner" },
  { value: "parent", label: "Parent" },
  { value: "grandparent", label: "Grandparent" },
  { value: "colleague", label: "Colleague" },
  { value: "other", label: "Other" },
];

const vibes: { value: MessageVibe; label: string; emoji: string }[] = [
  { value: "funny", label: "Funny", emoji: "😂" },
  { value: "emotional", label: "Emotional", emoji: "💖" },
  { value: "simple", label: "Simple", emoji: "🎂" },
  { value: "formal", label: "Formal", emoji: "🎩" },
  { value: "romantic", label: "Romantic", emoji: "💕" },
];

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const defaultFormData: Partial<Contact> = {
  name: "",
  whatsappNumber: "",
  birthdayDay: 1,
  birthdayMonth: 1,
  relationship: "friend",
  messageVibe: "simple",
  photos: [],
  autoSendEnabled: true,
  sendTime: "09:00",
};

export function AddContactDialog({
  open,
  onOpenChange,
  onSave,
  editContact,
}: AddContactDialogProps) {
  const [showGallery, setShowGallery] = useState(false);
  const [formData, setFormData] = useState<Partial<Contact>>(defaultFormData);
  
  useEffect(() => {
    if (open) {
      if (editContact) {
        setFormData(editContact);
      } else {
        setFormData(defaultFormData);
      }
      setShowGallery(false);
    }
  }, [open, editContact]);

  const handleSubmit = () => {
    if (!formData.name || !formData.whatsappNumber) {
      toast.error("Please fill in name and WhatsApp number");
      return;
    }

    const contact: Contact = {
      id: editContact?.id || crypto.randomUUID(),
      name: formData.name!,
      whatsappNumber: formData.whatsappNumber!,
      birthdayDay: formData.birthdayDay || 1,
      birthdayMonth: formData.birthdayMonth || 1,
      birthdayYear: formData.birthdayYear,
      relationship: formData.relationship as Relationship,
      messageVibe: formData.messageVibe as MessageVibe,
      photos: formData.photos || [],
      autoSendEnabled: formData.autoSendEnabled ?? true,
      sendTime: formData.sendTime || "09:00",
      createdAt: editContact?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(contact);
    onOpenChange(false);
  };

  const addPhoto = (url: string) => {
    setFormData((prev) => ({
      ...prev,
      photos: [...(prev.photos || []), url],
    }));
    setShowGallery(false);
  };

  const removePhoto = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      photos: prev.photos?.filter((_, i) => i !== index) || [],
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {editContact ? "Edit Contact" : "Add New Contact"}
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-6 py-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">WhatsApp Number</Label>
                <Input
                  id="phone"
                  value={formData.whatsappNumber}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      whatsappNumber: e.target.value,
                    }))
                  }
                  placeholder="+1234567890"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Day</Label>
                <Select
                  value={String(formData.birthdayDay)}
                  onValueChange={(v) =>
                    setFormData((prev) => ({ ...prev, birthdayDay: parseInt(v) }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 31 }, (_, i) => (
                      <SelectItem key={i + 1} value={String(i + 1)}>
                        {i + 1}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Month</Label>
                <Select
                  value={String(formData.birthdayMonth)}
                  onValueChange={(v) =>
                    setFormData((prev) => ({ ...prev, birthdayMonth: parseInt(v) }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((month, i) => (
                      <SelectItem key={i + 1} value={String(i + 1)}>
                        {month}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Year (optional)</Label>
                <Input
                  type="number"
                  placeholder="1990"
                  value={formData.birthdayYear || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      birthdayYear: e.target.value
                        ? parseInt(e.target.value)
                        : undefined,
                    }))
                  }
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Relationship</Label>
                <Select
                  value={formData.relationship}
                  onValueChange={(v) =>
                    setFormData((prev) => ({
                      ...prev,
                      relationship: v as Relationship,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {relationships.map((rel) => (
                      <SelectItem key={rel.value} value={rel.value}>
                        {rel.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Message Vibe</Label>
                <Select
                  value={formData.messageVibe}
                  onValueChange={(v) =>
                    setFormData((prev) => ({
                      ...prev,
                      messageVibe: v as MessageVibe,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {vibes.map((vibe) => (
                      <SelectItem key={vibe.value} value={vibe.value}>
                        {vibe.emoji} {vibe.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3">
              <Label>Photos</Label>
              <div className="flex flex-wrap gap-3">
                {formData.photos?.map((photo, index) => (
                  <div
                    key={index}
                    className="relative h-20 w-20 overflow-hidden rounded-lg"
                  >
                    <img
                      src={photo}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    <button
                      onClick={() => removePhoto(index)}
                      className="absolute right-1 top-1 rounded-full bg-black/50 p-1 text-white hover:bg-black/70"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => setShowGallery(!showGallery)}
                  className="flex h-20 w-20 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors"
                >
                  <Plus className="h-6 w-6 text-muted-foreground" />
                </button>
              </div>
              {showGallery && (
                <div className="rounded-xl border bg-muted/30 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium flex items-center gap-2">
                      <ImageIcon className="h-4 w-4" />
                      Select from Gallery
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowGallery(false)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {birthdayCards.map((card) => (
                      <button
                        key={card.id}
                        onClick={() => addPhoto(card.url)}
                        className="aspect-square overflow-hidden rounded-lg hover:ring-2 hover:ring-primary transition-all"
                      >
                        <img
                          src={card.url}
                          alt={card.name}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Or paste image URL</Label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="https://..."
                        id="customUrl"
                        className="text-sm"
                      />
                      <Button
                        size="sm"
                        onClick={() => {
                          const input = document.getElementById(
                            "customUrl"
                          ) as HTMLInputElement;
                          if (input.value) {
                            addPhoto(input.value);
                            input.value = "";
                          }
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between rounded-xl bg-muted/50 p-4">
              <div className="space-y-1">
                <Label>Auto-send enabled</Label>
                <p className="text-xs text-muted-foreground">
                  Automatically send birthday message
                </p>
              </div>
              <Switch
                checked={formData.autoSendEnabled}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, autoSendEnabled: checked }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Send Time</Label>
              <Input
                type="time"
                value={formData.sendTime}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, sendTime: e.target.value }))
                }
              />
            </div>
          </div>
        </ScrollArea>
        <DialogFooter className="pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            {editContact ? "Save Changes" : "Add Contact"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
