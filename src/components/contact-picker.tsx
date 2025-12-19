"use client";

import { useState, useEffect, useMemo } from "react";
import { Contact as AppContact } from "@/lib/types";
import { Contacts } from "@capacitor-community/contacts";
import { Capacitor } from "@capacitor/core";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMediaQuery } from "@/hooks/use-media-query";
import { motion } from "framer-motion";
import { Search, UserPlus, Phone, Loader2, Users, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ContactPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectContact: (contact: Partial<AppContact>) => void;
  existingNumbers?: string[];
}

interface ParsedContact {
  id: string;
  name: string;
  phone: string;
  birthday?: { day?: number; month?: number; year?: number };
  initials: string;
}

export function ContactPicker({
  open,
  onOpenChange,
  onSelectContact,
  existingNumbers = [],
}: ContactPickerProps) {
  const [deviceContacts, setDeviceContacts] = useState<ParsedContact[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  useEffect(() => {
    if (open) {
      loadDeviceContacts();
    }
  }, [open]);

    const loadDeviceContacts = async () => {
      setLoading(true);
      setError(null);
      
      try {
        if (Capacitor.getPlatform() === "web") {
          // Provide mock data for web to allow testing the UI
          const mockContacts: ParsedContact[] = [
            { id: "1", name: "Alice Smith", phone: "+1234567890", initials: "AS" },
            { id: "2", name: "Bob Johnson", phone: "+1987654321", initials: "BJ" },
            { id: "3", name: "Charlie Brown", phone: "+1122334455", initials: "CB" },
            { id: "4", name: "David Wilson", phone: "+1555666777", initials: "DW" },
            { id: "5", name: "Eva Green", phone: "+1444333222", initials: "EG" },
          ];
          setDeviceContacts(mockContacts);
          setLoading(false);
          return;
        }

        const permission = await Contacts.checkPermissions();
      if (permission.contacts !== "granted") {
        const request = await Contacts.requestPermissions();
        if (request.contacts !== "granted") {
          setError("Contact permission denied. Please enable it in settings.");
          setLoading(false);
          return;
        }
      }

      const result = await Contacts.getContacts({
        projection: {
          name: true,
          phones: true,
          birthday: true,
        },
      });

      const parsed: ParsedContact[] = result.contacts
        .filter((c) => c.phones && c.phones.length > 0)
        .map((c) => {
          const name = c.name?.display || 
            `${c.name?.given || ""} ${c.name?.family || ""}`.trim() || 
            "Unknown";
          const phone = c.phones?.[0]?.number?.replace(/[\s\-\(\)]/g, "") || "";
          const initials = name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);

            return {
              id: c.contactId || crypto.randomUUID(),
              name,
              phone,
              birthday: c.birthday ? {
                day: c.birthday.day || undefined,
                month: c.birthday.month || undefined,
                year: c.birthday.year || undefined,
              } : undefined,
              initials,
            };
        })
        .sort((a, b) => a.name.localeCompare(b.name));

      setDeviceContacts(parsed);
    } catch (err) {
      console.error("Error loading contacts:", err);
      setError("Could not load contacts. This feature works on mobile devices.");
    } finally {
      setLoading(false);
    }
  };

  const filteredContacts = useMemo(() => {
    if (!searchQuery) return deviceContacts;
    const q = searchQuery.toLowerCase();
    return deviceContacts.filter(
      (c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)
    );
  }, [deviceContacts, searchQuery]);

  const groupedContacts = useMemo(() => {
    const groups: Record<string, ParsedContact[]> = {};
    filteredContacts.forEach((contact) => {
      const letter = contact.name[0]?.toUpperCase() || "#";
      if (!groups[letter]) groups[letter] = [];
      groups[letter].push(contact);
    });
    return groups;
  }, [filteredContacts]);

  const handleSelect = (contact: ParsedContact) => {
    const normalizedPhone = contact.phone.replace(/[^\d+]/g, "");
    const isExisting = existingNumbers.some((num) => 
      num.replace(/[^\d+]/g, "") === normalizedPhone
    );

    if (isExisting) {
      toast.error("This contact is already added");
      return;
    }

    onSelectContact({
      name: contact.name,
      whatsappNumber: contact.phone,
      birthdayDay: contact.birthday?.day || 1,
      birthdayMonth: contact.birthday?.month || 1,
      birthdayYear: contact.birthday?.year,
    });
    onOpenChange(false);
    toast.success(`${contact.name} selected`);
  };

  const content = (
    <div className="flex flex-col h-full">
      <div className="px-4 pb-4 border-b border-white/5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <Input
            placeholder="Search contacts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12 rounded-xl bg-zinc-800/50 border-white/5 focus:border-indigo-500/50"
            autoFocus={false}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-500 mb-4" />
            <p className="text-zinc-500 text-sm">Loading contacts...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
            <div className="h-16 w-16 rounded-full bg-rose-500/10 flex items-center justify-center mb-4">
              <Users className="h-8 w-8 text-rose-400" />
            </div>
            <p className="text-zinc-400 text-sm mb-4">{error}</p>
            <Button
              variant="outline"
              onClick={loadDeviceContacts}
              className="rounded-full"
            >
              Try Again
            </Button>
          </div>
        ) : filteredContacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
            <div className="h-16 w-16 rounded-full bg-zinc-800 flex items-center justify-center mb-4">
              <Users className="h-8 w-8 text-zinc-600" />
            </div>
            <p className="text-zinc-500 text-sm">
              {searchQuery ? "No contacts found" : "No contacts with phone numbers"}
            </p>
          </div>
        ) : (
          <div className="py-2">
            {Object.entries(groupedContacts).map(([letter, contacts]) => (
              <div key={letter}>
                <div className="sticky top-0 z-10 px-4 py-2 bg-zinc-900/95 backdrop-blur-sm">
                  <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                    {letter}
                  </span>
                </div>
                {contacts.map((contact, index) => {
                  const isExisting = existingNumbers.some((num) =>
                    num.replace(/[^\d+]/g, "") === contact.phone.replace(/[^\d+]/g, "")
                  );
                  
                  return (
                    <motion.button
                      key={contact.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.02 }}
                      onClick={() => handleSelect(contact)}
                      disabled={isExisting}
                      className={cn(
                        "w-full flex items-center gap-4 px-4 py-3 hover:bg-white/5 transition-colors text-left",
                        isExisting && "opacity-40 cursor-not-allowed"
                      )}
                    >
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-indigo-600 to-rose-600 flex items-center justify-center shrink-0">
                        <span className="text-white font-medium text-sm">
                          {contact.initials}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-white truncate">
                          {contact.name}
                        </p>
                        <p className="text-sm text-zinc-500 flex items-center gap-1.5">
                          <Phone className="h-3 w-3" />
                          {contact.phone}
                        </p>
                      </div>
                      {isExisting ? (
                        <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-1 rounded-full">
                          Added
                        </span>
                      ) : (
                        <UserPlus className="h-5 w-5 text-indigo-400 shrink-0" />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md h-[80vh] p-0 border-white/10 bg-zinc-900/95 backdrop-blur-xl overflow-hidden flex flex-col">
          <DialogHeader className="px-4 py-4 border-b border-white/5 shrink-0">
            <DialogTitle className="text-xl font-serif text-white flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-400" />
              Import Contact
            </DialogTitle>
          </DialogHeader>
          {content}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="h-[92vh]">
        <DrawerHeader className="pb-2 border-b border-white/5">
          <DrawerTitle className="text-xl font-serif text-white flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-400" />
            Import Contact
          </DrawerTitle>
        </DrawerHeader>
        {content}
      </DrawerContent>
    </Drawer>
  );
}
