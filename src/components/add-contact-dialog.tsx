"use client";

import { useState, useEffect } from "react";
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
import { motion } from "framer-motion";
import { Contacts } from "@capacitor-community/contacts";
import { Capacitor } from "@capacitor/core";
import { uploadPhoto } from "@/lib/storage";
import { useRef } from "react";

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
        // Try to match country code from the number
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

    onSave(contact);
    onOpenChange(false);
  };

  const handleImportContact = async () => {
    try {
      if (Capacitor.getPlatform() === "web") {
        toast.info("Individual contact picking is not supported on web. Using mock data.");
        setFormData((prev) => ({
          ...prev,
          name: "Sample Contact",
          whatsappNumber: "+1234567890",
          birthdayDay: 15,
          birthdayMonth: 6,
        }));
        return;
      }

      const permission = await Contacts.getPermissions();
      if (permission.contacts !== "granted") {
        const request = await Contacts.requestPermissions();
        if (request.contacts !== "granted") {
          toast.error("Contacts permission denied");
          return;
        }
      }

        const result = await Contacts.pickContact();
        if (result.contact) {
          const { contact } = result;
          const name = contact.displayName || `${contact.name?.given || ""} ${contact.name?.family || ""}`.trim();
          let phone = contact.phoneNumbers?.[0]?.number?.replace(/[\s\-\(\)]/g, "") || "";
          
          // If phone starts with a known country code, extract it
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
        
        toast.success("Contact imported!");
      }
    } catch (error) {
      console.error("Error importing contact:", error);
      toast.error("Could not import contact. This feature is available on mobile devices.");
    }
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
          className="space-y-2"
        >
          <div className="flex items-center justify-between">
            <Label htmlFor="name" className="text-xs font-medium">Name</Label>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleImportContact}
              className="h-7 px-2 text-[10px] text-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 gap-1.5 font-medium rounded-lg"
            >
              <BookUser className="h-3 w-3" />
              Import from Contacts
            </Button>
          </div>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="John Doe"
              className="h-11 rounded-xl border-indigo-200/50 bg-white/50 dark:bg-zinc-800/50 focus:border-indigo-500 focus:ring-indigo-500/20"
            />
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
                  <SelectTrigger className="h-11 w-[90px] rounded-xl border-indigo-200/50 bg-white/50 dark:bg-zinc-800/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-indigo-100 dark:border-zinc-800">
                    <ScrollArea className="h-64">
                      {countryCodes.map((c) => (
                        <SelectItem key={`${c.code}-${c.name}`} value={c.code} className="rounded-lg">
                          <span className="flex items-center gap-2">
                            <span className="text-base">{c.flag}</span>
                            <span className="font-medium">{c.code}</span>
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
                  className="h-11 flex-1 rounded-xl border-indigo-200/50 bg-white/50 dark:bg-zinc-800/50 focus:border-indigo-500 focus:ring-indigo-500/20"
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
        <div className="grid grid-cols-[70px_1fr_90px] gap-2">
          <Select
            value={String(formData.birthdayDay)}
            onValueChange={(v) =>
              setFormData((prev) => ({ ...prev, birthdayDay: parseInt(v) }))
            }
          >
            <SelectTrigger className="h-11 rounded-xl border-indigo-200/50 bg-white/50 dark:bg-zinc-800/50">
              <SelectValue placeholder="Day" />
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
            <SelectTrigger className="h-11 rounded-xl border-indigo-200/50 bg-white/50 dark:bg-zinc-800/50">
              <SelectValue placeholder="Month" />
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
            className="h-11 rounded-xl border-indigo-200/50 bg-white/50 dark:bg-zinc-800/50"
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
            <SelectTrigger className="h-11 rounded-xl border-indigo-200/50 bg-white/50 dark:bg-zinc-800/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {relationships.map((rel) => (
                <SelectItem key={rel.value} value={rel.value} className="rounded-lg">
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
            <SelectTrigger className="h-11 rounded-xl border-indigo-200/50 bg-white/50 dark:bg-zinc-800/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {vibes.map((vibe) => (
                <SelectItem key={vibe.value} value={vibe.value} className="rounded-lg">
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
                    className="h-10 rounded-xl gap-2 border-indigo-200/50 hover:bg-indigo-50"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4 text-indigo-500" />
                    )}
                    Upload from Device
                  </Button>
                  <Button
                    variant="outline"
                    className="h-10 rounded-xl gap-2 border-indigo-200/50 hover:bg-indigo-50"
                    onClick={() => {
                      const input = document.getElementById("customUrl") as HTMLInputElement;
                      if (input?.value) {
                        addPhoto(input.value);
                        input.value = "";
                      }
                    }}
                  >
                    <Plus className="h-4 w-4 text-indigo-500" />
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
                    className="text-sm h-10 rounded-xl border-indigo-200/50"
                  />
                </div>
              </motion.div>
            )}
          </motion.div>


        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="flex items-center justify-between rounded-xl bg-indigo-500/10 p-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 shadow-lg">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">Auto-send</Label>
              <p className="text-[11px] text-muted-foreground">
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
        </motion.div>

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
          className="h-11 rounded-xl border-indigo-200/50 bg-white/50 dark:bg-zinc-800/50 focus:border-indigo-500 focus:ring-indigo-500/20"
        />
      </motion.div>
    </div>
  );

    if (isDesktop) {
      return (
        <Dialog open={open} onOpenChange={onOpenChange}>
          <DialogContent className="sm:max-w-md max-h-[90dvh] p-0 overflow-hidden border-0 shadow-2xl bg-gradient-to-b from-card to-card/95">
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
                  <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1 rounded-xl">
                    Cancel
                  </Button>
                  <div className="flex-1">
                    <Button 
                      onClick={handleSubmit} 
                      className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30 text-white"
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
        <DrawerContent className="max-h-[92dvh]">
          <div className="flex flex-col h-[92dvh] max-h-[92dvh]">
            <div className="mx-auto mt-4 h-2 w-[100px] rounded-full bg-muted flex-none" />
            <DrawerHeader className="pb-2 flex-none">
              <DrawerTitle className="text-xl text-indigo-500">
                {editContact ? "Edit Contact" : "Add New Contact"}
              </DrawerTitle>
            </DrawerHeader>
            
            <div className="flex-1 min-h-0 px-4">
              <ScrollArea className="h-full">
                <div className="pb-10">
                  {formContent}
                </div>
              </ScrollArea>
            </div>
  
            <DrawerFooter className="pt-4 pb-10 border-t bg-background/95 backdrop-blur-md flex-none">
              <div className="flex flex-col gap-2">
                <Button 
                  onClick={handleSubmit} 
                  className="h-12 rounded-xl w-full bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30 text-white"
                >
                  Save Contact
                </Button>
                <DrawerClose asChild>
                  <Button variant="outline" className="h-12 rounded-xl">Cancel</Button>
                </DrawerClose>
              </div>
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
    );
}
