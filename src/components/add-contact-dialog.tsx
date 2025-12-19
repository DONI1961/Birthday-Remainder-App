"use client";

import { useState, useEffect, useRef } from "react";
import { Contact, Relationship, MessageVibe } from "@/lib/types";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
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
import { Textarea } from "@/components/ui/textarea";
import { birthdayCards } from "@/lib/birthday-cards";
import { Plus, X, ImageIcon, Sparkles, BookUser, Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMediaQuery } from "@/hooks/use-media-query";
import { motion, AnimatePresence } from "framer-motion";
import { Contacts } from "@capacitor-community/contacts";
import { Capacitor } from "@capacitor/core";
import { uploadPhoto } from "@/lib/storage";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

interface AddContactDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (contact: Contact) => void;
  editContact?: Contact | null;
  prefillData?: Partial<Contact> | null;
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

const countryCodes = [
  { name: "India", code: "+91", flag: "🇮🇳" },
  { name: "United States", code: "+1", flag: "🇺🇸" },
  { name: "United Kingdom", code: "+44", flag: "🇬🇧" },
  { name: "Australia", code: "+61", flag: "🇦🇺" },
  { name: "Canada", code: "+1", flag: "🇨🇦" },
  { name: "Germany", code: "+49", flag: "🇩🇪" },
  { name: "France", code: "+33", flag: "🇫🇷" },
  { name: "Singapore", code: "+65", flag: "🇸🇬" },
  { name: "UAE", code: "+971", flag: "🇦🇪" },
  { name: "Saudi Arabia", code: "+966", flag: "🇸🇦" },
  { name: "Pakistan", code: "+92", flag: "🇵🇰" },
  { name: "Bangladesh", code: "+880", flag: "🇧🇩" },
  { name: "Malaysia", code: "+60", flag: "🇲🇾" },
  { name: "Indonesia", code: "+62", flag: "🇮🇩" },
  { name: "Sri Lanka", code: "+94", flag: "🇱🇰" },
  { name: "Nepal", code: "+977", flag: "🇳🇵" },
].sort((a, b) => a.name.localeCompare(b.name));

const months = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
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
  prefillData,
}: AddContactDialogProps) {
  const [showGallery, setShowGallery] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState<Partial<Contact>>(defaultFormData);
  const [selectedCountryCode, setSelectedCountryCode] = useState("+91");
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      if (editContact) {
        setFormData(editContact);
        const matched = countryCodes.find(c => editContact.whatsappNumber.startsWith(c.code));
        if (matched) {
          setSelectedCountryCode(matched.code);
          setFormData(prev => ({ ...prev, whatsappNumber: editContact.whatsappNumber.replace(matched.code, "") }));
        }
      } else if (prefillData) {
        setFormData({ ...defaultFormData, ...prefillData });
        if (prefillData.whatsappNumber) {
          const matched = countryCodes.find(c => prefillData.whatsappNumber?.startsWith(c.code));
          if (matched) {
            setSelectedCountryCode(matched.code);
            setFormData(prev => ({ ...prev, whatsappNumber: prefillData.whatsappNumber?.replace(matched.code, "") }));
          }
        }
      } else {
        setFormData(defaultFormData);
      }
      setShowGallery(false);
      setIsUploading(false);
    }
  }, [open, editContact, prefillData]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    try {
      setIsUploading(true);
      const url = await uploadPhoto(file);
      addPhoto(url);
      toast.success('Photo uploaded successfully');
    } catch (error) {
      console.error('Error uploading photo:', error);
      toast.error('Failed to upload photo');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.whatsappNumber) {
      toast.error("Please fill in name and WhatsApp number");
      return;
    }

    const fullNumber = selectedCountryCode + formData.whatsappNumber.replace(/\D/g, "");
    const digits = fullNumber.replace(/\D/g, "");

    if (digits.length < 10) {
      toast.error("Please enter a valid WhatsApp number");
      return;
    }

    const contact: Contact = {
      id: editContact?.id || crypto.randomUUID(),
      name: formData.name!,
      whatsappNumber: fullNumber,
      birthdayDay: formData.birthdayDay || 1,
      birthdayMonth: formData.birthdayMonth || 1,
      birthdayYear: formData.birthdayYear,
      relationship: formData.relationship as Relationship,
      messageVibe: formData.messageVibe as MessageVibe,
      photos: formData.photos || [],
      autoSendEnabled: formData.autoSendEnabled ?? true,
      sendTime: formData.sendTime || "09:00",
      customMessage: formData.customMessage,
      createdAt: editContact?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      Haptics.impact({ style: ImpactStyle.Medium });
    } catch {
      // Ignore
    }

    onSave(contact);
    onOpenChange(false);
  };

  const [phoneContacts, setPhoneContacts] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (open && Capacitor.isNativePlatform()) {
      loadPhoneContacts();
    }
  }, [open]);

  useEffect(() => {
    if (!formData.name || !phoneContacts.length) {
      setSuggestions([]);
      return;
    }

    const query = formData.name.toLowerCase();
    const matches = phoneContacts.filter(c => {
      const name = (c.name?.display || `${c.name?.given || ""} ${c.name?.family || ""}`).toLowerCase();
      return name.includes(query);
    }).slice(0, 5);

    setSuggestions(matches);
    setShowSuggestions(matches.length > 0);
  }, [formData.name, phoneContacts]);

  const loadPhoneContacts = async () => {
    try {
      const permission = await Contacts.checkPermissions();
      if (permission.contacts !== "granted") {
        const request = await Contacts.requestPermissions();
        if (request.contacts !== "granted") return;
      }

      const result = await Contacts.getContacts({
        projection: {
          name: true,
          phones: true,
          birthday: true,
        },
      });

      setPhoneContacts(result.contacts);
    } catch (error) {
      console.error("Error loading contacts:", error);
    }
  };

  const handleSelectContact = (contact: any) => {
    const name = contact.name?.display || `${contact.name?.given || ""} ${contact.name?.family || ""}`.trim();
    let phone = contact.phones?.[0]?.number?.replace(/[\s\-\(\)]/g, "") || "";

    const matched = countryCodes.find(c => phone.startsWith(c.code));
    if (matched) {
      setSelectedCountryCode(matched.code);
      phone = phone.replace(matched.code, "");
    }

    const birthday = contact.birthday;

    setFormData((prev) => ({
      ...prev,
      name: name || prev.name,
      whatsappNumber: phone || prev.whatsappNumber,
      birthdayDay: birthday?.day || prev.birthdayDay,
      birthdayMonth: birthday?.month || prev.birthdayMonth,
      birthdayYear: birthday?.year || prev.birthdayYear,
    }));

    setShowSuggestions(false);
    toast.success("Contact details filled! ✨");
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

  const formContent = (
    <div className="space-y-5 py-2">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="space-y-4"
      >
        <div className="space-y-2">
          <Label htmlFor="name" className="text-xs font-medium text-zinc-400">Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, name: e.target.value }))
            }
            onFocus={() => {
              if (formData.name && suggestions.length > 0) setShowSuggestions(true);
            }}
            placeholder="Type to search phone contacts..."
            className="h-10 rounded-xl border-white/10 bg-zinc-900/50 focus:border-indigo-500/50 focus:bg-zinc-900 focus:ring-indigo-500/20"
          />

          <AnimatePresence>
            {showSuggestions && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 bg-[#121217] border border-white/10 rounded-xl overflow-hidden shadow-sm"
              >
                <div className="px-3 py-2 text-[10px] uppercase font-bold text-zinc-500 bg-white/5 border-b border-white/5">
                  Suggested Contacts
                </div>
                <div className="max-h-[200px] overflow-y-auto">
                  {suggestions.map((contact, i) => (
                    <button
                      key={contact.contactId || i}
                      onClick={() => handleSelectContact(contact)}
                      className="w-full text-left px-3 py-3 hover:bg-white/5 transition-colors flex items-center gap-3 border-b border-white/5 last:border-0"
                    >
                      <div className="h-8 w-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold text-xs ring-1 ring-indigo-500/20">
                        {(contact.name?.given?.[0] || contact.name?.display?.[0] || "?").toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-zinc-200 font-medium truncate">
                          {contact.name?.display || `${contact.name?.given || ""} ${contact.name?.family || ""}`}
                        </p>
                        <p className="text-[11px] text-zinc-500 truncate">
                          {contact.phones?.[0]?.number || "No number"}
                        </p>
                      </div>
                      {contact.birthday && <Sparkles className="h-3 w-3 text-amber-400" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="space-y-2"
      >
        <Label htmlFor="phone" className="text-xs font-medium">WhatsApp Number</Label>
        <div className="flex gap-2">
          <Select
            value={selectedCountryCode}
            onValueChange={setSelectedCountryCode}
          >
            <SelectTrigger className="h-8 w-28 rounded-xl border-indigo-200/50 focus:border-indigo-500 focus:ring-indigo-500/20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <ScrollArea className="h-64">
                {countryCodes.map((c) => (
                  <SelectItem key={`${c.code}-${c.name}`} value={c.code}>
                    <span className="flex items-center gap-2">
                      <span>{c.flag}</span>
                      <span>{c.code}</span>
                    </span>
                  </SelectItem>
                ))}
              </ScrollArea>
            </SelectContent>
          </Select>
          <Input
            id="phone"
            value={formData.whatsappNumber}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                whatsappNumber: e.target.value,
              }))
            }
            placeholder="1234567890"
            className="h-8 flex-1 rounded-xl border-indigo-200/50 focus:border-indigo-500 focus:ring-indigo-500/20"
            type="tel"
          />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="space-y-2"
      >
        <Label className="text-xs font-medium">Birthday</Label>
        <div className="grid grid-cols-3 gap-2">
          <Select
            value={String(formData.birthdayDay)}
            onValueChange={(v) =>
              setFormData((prev) => ({ ...prev, birthdayDay: parseInt(v) }))
            }
          >
            <SelectTrigger className="h-8 rounded-xl border-indigo-200/50 focus:border-indigo-500 focus:ring-indigo-500/20">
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
          <Select
            value={String(formData.birthdayMonth)}
            onValueChange={(v) =>
              setFormData((prev) => ({ ...prev, birthdayMonth: parseInt(v) }))
            }
          >
            <SelectTrigger className="h-8 rounded-xl border-indigo-200/50 focus:border-indigo-500 focus:ring-indigo-500/20">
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
          <Input
            type="number"
            placeholder="Year"
            value={formData.birthdayYear || ""}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                birthdayYear: e.target.value
                  ? parseInt(e.target.value)
                  : undefined,
              }))
            }
            className="h-8 rounded-xl border-indigo-200/50 focus:border-indigo-500 focus:ring-indigo-500/20"
          />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-2 gap-3"
      >
        <div className="space-y-2">
          <Label className="text-xs font-medium">Relationship</Label>
          <Select
            value={formData.relationship}
            onValueChange={(v) =>
              setFormData((prev) => ({
                ...prev,
                relationship: v as Relationship,
              }))
            }
          >
            <SelectTrigger className="h-8 rounded-xl border-indigo-200/50 focus:border-indigo-500 focus:ring-indigo-500/20">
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
          <Label className="text-xs font-medium">Message Vibe</Label>
          <Select
            value={formData.messageVibe}
            onValueChange={(v) =>
              setFormData((prev) => ({
                ...prev,
                messageVibe: v as MessageVibe,
              }))
            }
          >
            <SelectTrigger className="h-8 rounded-xl border-indigo-200/50 focus:border-indigo-500 focus:ring-indigo-500/20">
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
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="space-y-2"
      >
        <Label htmlFor="customMessage" className="text-xs font-medium flex items-center gap-2">
          Custom Message
          <span className="text-[10px] text-muted-foreground font-normal">(Optional)</span>
        </Label>
        <Textarea
          id="customMessage"
          value={formData.customMessage || ""}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, customMessage: e.target.value }))
          }
          placeholder="Enter a custom birthday wish..."
          className="min-h-[80px] rounded-xl resize-none border-indigo-200/50 focus:border-indigo-500 focus:ring-indigo-500/20 text-sm"
        />
        <p className="text-[10px] text-muted-foreground">
          Leave empty to use AI-generated messages
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-2"
      >
        <Label className="text-xs font-medium">Photos</Label>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept="image/*"
          className="hidden"
        />
        <div className="flex flex-wrap gap-2">
          {formData.photos?.map((photo, index) => (
            <motion.div
              key={index}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="relative h-16 w-16 overflow-hidden rounded-xl shadow-lg"
            >
              <img
                src={photo}
                alt=""
                className="h-full w-full object-cover"
              />
              <button
                onClick={() => removePhoto(index)}
                className="absolute right-1 top-1 rounded-full bg-black/50 p-1 text-white active:bg-black/70"
              >
                <X className="h-3 w-3" />
              </button>
            </motion.div>
          ))}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={isUploading}
            onClick={() => setShowGallery(!showGallery)}
            className="flex h-16 w-16 items-center justify-center rounded-xl border-2 border-dashed border-indigo-300/50 hover:border-indigo-500/50 hover:bg-indigo-50/50 transition-colors disabled:opacity-50"
          >
            {isUploading ? (
              <Loader2 className="h-5 w-5 text-indigo-500 animate-spin" />
            ) : (
              <Plus className="h-5 w-5 text-indigo-500" />
            )}
          </motion.button>
        </div>
        {showGallery && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="rounded-xl border bg-gradient-to-br from-indigo-50/50 to-indigo-50/50 dark:from-indigo-950/20 dark:to-indigo-950/20 p-3 space-y-3 mt-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-indigo-500" />
                Select Photo
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => setShowGallery(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="h-8 rounded-xl gap-2 border-indigo-200/50 hover:bg-indigo-50 text-[13px]"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                {isUploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5 text-indigo-500" />
                )}
                Upload
              </Button>
              <Button
                variant="outline"
                className="h-8 rounded-xl gap-2 border-indigo-200/50 hover:bg-indigo-50 text-[13px]"
                onClick={() => {
                  const input = document.getElementById("customUrl") as HTMLInputElement;
                  if (input?.value) {
                    addPhoto(input.value);
                    input.value = "";
                  }
                }}
              >
                <Plus className="h-3.5 w-3.5 text-indigo-500" />
                Use URL
              </Button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-indigo-100" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-white dark:bg-zinc-900 px-2 text-indigo-400 font-medium">Or choose from preset cards</span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {birthdayCards.slice(0, 8).map((card) => (
                <motion.button
                  key={card.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => addPhoto(card.url)}
                  className="aspect-square overflow-hidden rounded-lg ring-offset-2 hover:ring-2 hover:ring-indigo-500 transition-all"
                >
                  <img
                    src={card.url}
                    alt={card.name}
                    className="h-full w-full object-cover"
                  />
                </motion.button>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Paste image URL here..."
                id="customUrl"
                className="text-sm h-9 rounded-xl border-indigo-200/50"
              />
            </div>
          </motion.div>
        )}
      </motion.div>

      <div className="flex items-center justify-between rounded-xl bg-indigo-500/10 p-3"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 shadow-lg">
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </div>
          <div className="space-y-0.5">
            <Label className="text-[13px] font-medium">Auto-send</Label>
            <p className="text-[10px] text-muted-foreground">
              Send message automatically
            </p>
          </div>
        </div>
        <Switch
          checked={formData.autoSendEnabled}
          onCheckedChange={(checked) =>
            setFormData((prev) => ({ ...prev, autoSendEnabled: checked }))
          }
          className="data-[state=checked]:bg-indigo-600"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="space-y-2"
      >
        <Label className="text-xs font-medium">Send Time</Label>
        <Input
          type="time"
          value={formData.sendTime}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, sendTime: e.target.value }))
          }
          className="h-9 rounded-xl border-indigo-200/50 focus:border-indigo-500 focus:ring-indigo-500/20"
        />
      </motion.div>
    </div>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[90vw] sm:max-w-sm max-h-[90dvh] p-0 overflow-hidden border-0 shadow-2xl bg-gradient-to-b from-card to-card/95">
          <div className="flex flex-col h-full max-h-[90dvh] w-full">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 pb-2 flex-none"
            >
              <DialogHeader>
                <DialogTitle className="text-xl text-indigo-500">
                  {editContact ? "Edit Contact" : "Add New Contact"}
                </DialogTitle>
              </DialogHeader>
            </motion.div>

            <div className="flex-1 min-h-0 px-6">
              <ScrollArea className="h-full pr-4 -mr-4">
                <div className="pb-6">
                  {formContent}
                </div>
              </ScrollArea>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 pt-4 border-t flex-none bg-card/50 backdrop-blur-sm"
            >
              <DialogFooter className="flex-row gap-2 sm:justify-between">
                <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1 h-8 rounded-xl text-xs">
                  Cancel
                </Button>
                <div className="flex-1">
                  <Button
                    onClick={handleSubmit}
                    className="w-full h-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30 text-white text-xs"
                  >
                    Save Contact
                  </Button>
                </div>
              </DialogFooter>
            </motion.div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader className="pb-2 flex-none">
          <DrawerTitle className="text-xl text-indigo-500">
            {editContact ? "Edit Contact" : "Add New Contact"}
          </DrawerTitle>
        </DrawerHeader>

        <div className="flex-1 min-h-0 px-4 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="pb-6">
              {formContent}
            </div>
          </ScrollArea>
        </div>

        <DrawerFooter className="pt-3 pb-6 border-t bg-background/95 backdrop-blur-md flex-none">
          <div className="flex flex-col gap-2">
            <Button
              onClick={handleSubmit}
              className="h-12 rounded-xl w-full bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30 text-white text-sm font-medium"
            >
              Save Contact
            </Button>
            <DrawerClose asChild>
              <Button variant="outline" className="h-10 rounded-xl text-sm">Cancel</Button>
            </DrawerClose>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
